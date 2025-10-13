import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ActivityIndicator, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { triggerHaptic } from '../utils/haptics';
import { useAudio } from '../contexts/AudioContext';
import TrackDetailModal from './TrackDetailModal';

const TrackCard = ({ track, isFav = false, onToggleFavorite }) => {
  if (!track) return null;

  const title = track.trackName || track.collectionName || 'Unknown';
  const artist = track.artistName || '';
  const album = track.collectionName || '';
  const artwork = track.artworkUrl100 || null;
  const preview = track.previewUrl || null;
  const trackId = track.trackId;

  const { currentTrackId, isPlaying, playTrack } = useAudio();
  const [isLoading] = useState(false);
  const [showDetail, setShowDetail] = useState(false);

  const isCurrentTrack = currentTrackId === trackId;
  const isThisTrackPlaying = isCurrentTrack && isPlaying;

  const handleCardPress = () => {
    triggerHaptic('light');
    setShowDetail(true);
  };

  const togglePlayback = () => {
    if (!preview) return;
    
    triggerHaptic('light');
    playTrack(trackId, preview);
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
      <TouchableOpacity 
        style={styles.card} 
        onPress={handleCardPress}
        activeOpacity={0.7}
      >
        {artwork ? <Image source={{ uri: artwork }} style={styles.art} /> : null}
        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={1}>{title}</Text>
          {artist ? <Text style={styles.artist} numberOfLines={1}>{artist}</Text> : null}
          {album ? <Text style={styles.album} numberOfLines={1}>{album}</Text> : null}
          
          <View style={styles.controls}>
            {preview ? (
              <TouchableOpacity onPress={togglePlayback} style={styles.playBtn} disabled={isLoading}>
                {isLoading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Ionicons name={isThisTrackPlaying ? 'pause' : 'play'} size={16} color="#fff" />
                )}
              </TouchableOpacity>
            ) : null}
            
            {onToggleFavorite ? (
              <TouchableOpacity onPress={handleFavoriteToggle} style={styles.favBtn}>
                <Ionicons name={isFav ? 'heart' : 'heart-outline'} size={20} color={isFav ? '#ff4d4f' : '#999'} />
              </TouchableOpacity>
            ) : null}

            <TouchableOpacity onPress={handleCardPress} style={styles.infoBtn}>
              <Ionicons name="information-circle-outline" size={20} color="#666" />
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>

      <TrackDetailModal 
        visible={showDetail}
        track={track}
        onClose={() => setShowDetail(false)}
      />
    </>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: Platform.OS === 'ios' ? 16 : 12,
    padding: Platform.OS === 'ios' ? 12 : 10,
    marginVertical: 4,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        borderWidth: 1,
        borderColor: '#f0f0f0',
      },
      android: {
        elevation: 3,
      },
    }),
  },
  art: {
    width: 80,
    height: 80,
    borderRadius: Platform.OS === 'ios' ? 12 : 8,
    marginRight: 12,
    backgroundColor: '#f5f5f5',
  },
  info: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    fontSize: Platform.OS === 'ios' ? 17 : 16,
    fontWeight: Platform.OS === 'ios' ? '600' : '700',
    color: '#111',
    letterSpacing: Platform.OS === 'ios' ? -0.3 : 0,
  },
  artist: {
    fontSize: Platform.OS === 'ios' ? 14 : 13,
    color: '#666',
    marginTop: 4,
  },
  album: {
    fontSize: Platform.OS === 'ios' ? 12 : 12,
    color: '#999',
    marginTop: 2,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    gap: 10,
  },
  playBtn: {
    backgroundColor: '#4facfe',
    paddingVertical: Platform.OS === 'ios' ? 10 : 8,
    paddingHorizontal: Platform.OS === 'ios' ? 16 : 14,
    borderRadius: Platform.OS === 'ios' ? 12 : 20,
    minWidth: 50,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#4facfe',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  favBtn: {
    padding: 8,
    borderRadius: 20,
    ...Platform.select({
      ios: {
        backgroundColor: '#f9f9f9',
      },
    }),
  },
  infoBtn: {
    padding: 8,
    borderRadius: 20,
    ...Platform.select({
      ios: {
        backgroundColor: '#f9f9f9',
      },
    }),
  },
});

export default TrackCard;
