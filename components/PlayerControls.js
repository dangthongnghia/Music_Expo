import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet, Platform, Share, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAudio } from '../contexts/AudioContext';
import { useTheme } from '../contexts/ThemeContext';
import { triggerHaptic } from '../utils/haptics';

const PlayerControls = () => {
  const { theme } = useTheme();
  const {
    currentTrackId,
    isPlaying,
    isShuffleEnabled,
    repeatMode,
    currentIndex,
    playlist,
    playTrack,
    pauseTrack,
    playNext,
    playPrevious,
    toggleShuffle,
    toggleRepeat,
  } = useAudio();

  // Don't show controls if no track is playing
  if (!currentTrackId || playlist.length === 0) {
    return null;
  }

  const handleShuffle = () => {
    triggerHaptic();
    toggleShuffle();
  };

  const handleRepeat = () => {
    triggerHaptic();
    toggleRepeat();
  };

  const handlePrevious = () => {
    triggerHaptic();
    playPrevious();
  };

  const handleNext = () => {
    triggerHaptic();
    playNext();
  };

  const handlePlayPause = () => {
    triggerHaptic();
    const currentTrack = playlist[currentIndex];
    if (currentTrack) {
      playTrack(currentTrack.trackId, currentTrack.previewUrl, playlist, currentIndex);
    }
  };

  const handleShare = async () => {
    triggerHaptic('light');
    
    const track = playlist[currentIndex];
    if (!track) return;

    try {
      const message = `🎵 ${track.trackName || 'Unknown Track'}
🎤 Artist: ${track.artistName || 'Unknown Artist'}
💿 Album: ${track.collectionName || 'N/A'}
${track.trackViewUrl ? `\n🔗 Listen on iTunes: ${track.trackViewUrl}` : ''}`;

      const result = await Share.share({
        message: message,
        title: `Share: ${track.trackName}`,
      });

      if (result.action === Share.sharedAction) {
        triggerHaptic('success');
      }
    } catch (error) {
      triggerHaptic('error');
      Alert.alert('Error', 'Unable to share this track');
    }
  };

  const getRepeatIcon = () => {
    if (repeatMode === 'one') return 'repeat-outline';
    return 'repeat';
  };

  const getRepeatColor = () => {
    if (repeatMode === 'off') return '#999';
    return Platform.OS === 'ios' ? '#007AFF' : '#4facfe';
  };

  const getShuffleColor = () => {
    return isShuffleEnabled 
      ? (Platform.OS === 'ios' ? '#007AFF' : '#4facfe')
      : '#999';
  };

  const currentTrack = playlist[currentIndex];
  if (!currentTrack) return null;

  return (
    <View style={[styles.container, { backgroundColor: theme.playerBackground, borderTopColor: theme.playerBorder }]}>
      {/* Track Info with Share Button */}
      <View style={styles.trackInfoContainer}>
        <View style={styles.trackInfo}>
          <Text style={[styles.trackName, { color: theme.text }]} numberOfLines={1}>
            {currentTrack.trackName}
          </Text>
          <Text style={[styles.artistName, { color: theme.textSecondary }]} numberOfLines={1}>
            {currentTrack.artistName}
          </Text>
        </View>
        <TouchableOpacity onPress={handleShare} style={[styles.shareButton, { backgroundColor: theme.backgroundTertiary }]}>
          <Ionicons 
            name="share-social" 
            size={22} 
            color={theme.primary} 
          />
        </TouchableOpacity>
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        {/* Shuffle Button */}
        <TouchableOpacity onPress={handleShuffle} style={styles.controlButton}>
          <Ionicons 
            name="shuffle" 
            size={20} 
            color={getShuffleColor()} 
          />
        </TouchableOpacity>

        {/* Previous Button */}
        <TouchableOpacity 
          onPress={handlePrevious} 
          style={styles.controlButton}
          disabled={currentIndex <= 0 && repeatMode !== 'all'}
        >
          <Ionicons 
            name="play-skip-back" 
            size={28} 
            color={currentIndex <= 0 && repeatMode !== 'all' ? theme.textTertiary : theme.text} 
          />
        </TouchableOpacity>

        {/* Play/Pause Button */}
        <TouchableOpacity onPress={handlePlayPause} style={[styles.playButton, { backgroundColor: theme.primary }]}>
          <Ionicons 
            name={isPlaying ? 'pause' : 'play'} 
            size={32} 
            color="#fff" 
          />
        </TouchableOpacity>

        {/* Next Button */}
        <TouchableOpacity 
          onPress={handleNext} 
          style={styles.controlButton}
          disabled={currentIndex >= playlist.length - 1 && repeatMode !== 'all'}
        >
          <Ionicons 
            name="play-skip-forward" 
            size={28} 
            color={currentIndex >= playlist.length - 1 && repeatMode !== 'all' ? theme.textTertiary : theme.text} 
          />
        </TouchableOpacity>

        {/* Repeat Button */}
        <TouchableOpacity onPress={handleRepeat} style={styles.controlButton}>
          <View>
            <Ionicons 
              name={getRepeatIcon()} 
              size={20} 
              color={getRepeatColor()} 
            />
            {repeatMode === 'one' && (
              <View style={styles.repeatOneBadge}>
                <Text style={styles.repeatOneText}>1</Text>
              </View>
            )}
          </View>
        </TouchableOpacity>
      </View>

      {/* Progress Indicator */}
      <Text style={[styles.progressText, { color: theme.textTertiary }]}>
        {currentIndex + 1} / {playlist.length}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    paddingVertical: 12,
    paddingHorizontal: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  trackInfoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  trackInfo: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 8,
  },
  trackName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
    textAlign: 'center',
  },
  artistName: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  shareButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: Platform.OS === 'ios' ? '#f0f0f0' : '#f5f5f5',
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  controlButton: {
    padding: 8,
    marginHorizontal: 8,
  },
  playButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Platform.OS === 'ios' ? '#007AFF' : '#4facfe',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#007AFF',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  repeatOneBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: Platform.OS === 'ios' ? '#007AFF' : '#4facfe',
    alignItems: 'center',
    justifyContent: 'center',
  },
  repeatOneText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#fff',
  },
  progressText: {
    textAlign: 'center',
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
});

export default PlayerControls;
