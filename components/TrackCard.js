import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ActivityIndicator, Platform, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { triggerHaptic } from '../utils/haptics';
import { useAudio } from '../contexts/AudioContext';
import { useTheme } from '../contexts/ThemeContext';
import TrackDetailModal from './TrackDetailModal';

const TrackCard = ({ track, isFav = false, onToggleFavorite, onAddToPlaylist, playlist = null, trackIndex = -1 }) => {
  const { theme } = useTheme();
  if (!track) return null;

  const title = track.trackName || track.collectionName || 'Unknown';
  const artist = track.artistName || '';
  const artwork = track.artworkUrl100 ? track.artworkUrl100.replace('100x100', '400x400') : null;
  const preview = track.previewUrl || null;
  const trackId = track.trackId;

  const { currentTrackId, isPlaying, playTrack } = useAudio();
  const [isLoading] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const [anim] = useState(new Animated.Value(1));

  const isCurrentTrack = currentTrackId === trackId;
  const isThisTrackPlaying = isCurrentTrack && isPlaying;

  const handlePressIn = () => {
    Animated.spring(anim, {
      toValue: 0.97,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(anim, {
      toValue: 1,
      friction: 5,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  const handleCardPress = () => {
    triggerHaptic('light');
    setShowDetail(true);
  };

  const togglePlayback = () => {
    if (!preview) return;
    
    triggerHaptic('light');
    playTrack(trackId, preview, playlist, trackIndex);
    triggerHaptic('success');
  };

  const handleFavoriteToggle = () => {
    triggerHaptic(isFav ? 'light' : 'medium');
    if (onToggleFavorite) {
      onToggleFavorite(track);
    }
  };

  return (
    <>
      <Animated.View style={{ transform: [{ scale: anim }] }}>
        <TouchableOpacity 
          style={styles.card}
          onPress={handleCardPress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          activeOpacity={0.9}
        >
          <LinearGradient
            colors={isThisTrackPlaying ? [theme.primary, theme.background] : [theme.card, theme.card]}
            style={styles.gradient}
          >
            <Image source={{ uri: artwork }} style={styles.art} />
            <View style={styles.info}>
              <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>{title}</Text>
              <Text style={[styles.artist, { color: theme.textSecondary }]} numberOfLines={1}>{artist}</Text>
            </View>
            <View style={styles.controls}>
              {preview ? (
                <TouchableOpacity onPress={togglePlayback} style={styles.playBtn} disabled={isLoading}>
                  {isLoading ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <Ionicons name={isThisTrackPlaying ? 'pause-circle' : 'play-circle'} size={48} color={theme.primary} />
                  )}
                </TouchableOpacity>
              ) : null}
              
              {onToggleFavorite ? (
                <TouchableOpacity onPress={handleFavoriteToggle} style={styles.favBtn}>
                  <Ionicons name={isFav ? 'heart' : 'heart-outline'} size={24} color={isFav ? theme.primary : theme.textTertiary} />
                </TouchableOpacity>
              ) : null}
            </View>
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>

      <TrackDetailModal 
        visible={showDetail}
        track={track}
        onClose={() => setShowDetail(false)}
        onAddToPlaylist={onAddToPlaylist}
      />
    </>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    overflow: 'hidden',
    marginVertical: 8,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  gradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  art: {
    width: 80,
    height: 80,
    borderRadius: 12,
    marginRight: 16,
    backgroundColor: '#f0f0f0',
  },
  info: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    fontFamily: Platform.OS === 'ios' ? 'System' : 'sans-serif-medium',
  },
  artist: {
    fontSize: 14,
    marginTop: 4,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'sans-serif',
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  playBtn: {
    marginRight: 12,
  },
  favBtn: {
    padding: 8,
  },
});

export default TrackCard;