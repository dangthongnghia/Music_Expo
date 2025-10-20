import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAudioPlayer } from 'expo-audio';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AudioContext = createContext();

// Repeat modes: 'off' | 'all' | 'one'
const REPEAT_MODES = {
  OFF: 'off',
  ALL: 'all',
  ONE: 'one',
};

export const AudioProvider = ({ children }) => {
  const [currentTrackId, setCurrentTrackId] = useState(null);
  const [currentUrl, setCurrentUrl] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isShuffleEnabled, setIsShuffleEnabled] = useState(false);
  const [repeatMode, setRepeatMode] = useState(REPEAT_MODES.OFF);
  const [playlist, setPlaylist] = useState([]); // Current playing playlist
  const [originalPlaylist, setOriginalPlaylist] = useState([]); // Original order before shuffle
  const [currentIndex, setCurrentIndex] = useState(-1);
  
  // Single global player
  const player = useAudioPlayer(currentUrl);

  // Load saved preferences on mount
  useEffect(() => {
    const loadPreferences = async () => {
      try {
        const [shuffleStr, repeatStr] = await Promise.all([
          AsyncStorage.getItem('shuffle_enabled'),
          AsyncStorage.getItem('repeat_mode'),
        ]);
        
        if (shuffleStr !== null) {
          setIsShuffleEnabled(shuffleStr === 'true');
        }
        if (repeatStr !== null) {
          setRepeatMode(repeatStr);
        }
      } catch (error) {
        console.log('Error loading audio preferences:', error);
      }
    };
    
    loadPreferences();
  }, []);

  // Effect to control player play/pause
  useEffect(() => {
    if (!player || !currentUrl) return;

    const controlPlayer = async () => {
      try {
        if (isPlaying) {
          await player.play();
        } else {
          await player.pause();
        }
      } catch (error) {
        console.log('Error controlling player:', error);
      }
    };

    controlPlayer();
  }, [isPlaying, currentUrl, player]);

  // Effect to handle track ending
  useEffect(() => {
    if (!player) return;

    const checkStatus = setInterval(() => {
      if (player.playing === false && isPlaying && player.currentTime >= player.duration - 0.1) {
        // Track ended
        if (repeatMode === REPEAT_MODES.ONE) {
          // Replay the same track
          player.seekTo(0);
          player.play();
        } else {
          // Move to next track
          playNext();
        }
      }
    }, 500);

    return () => clearInterval(checkStatus);
  }, [player, isPlaying, repeatMode]);

  // Shuffle array using Fisher-Yates algorithm
  const shuffleArray = (array) => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  const playTrack = (trackId, url, playlistTracks = null, trackIndex = -1) => {
    if (currentTrackId === trackId) {
      // Toggle play/pause for same track
      setIsPlaying(!isPlaying);
    } else {
      // Play new track
      // Set up playlist if provided
      if (playlistTracks && playlistTracks.length > 0) {
        setOriginalPlaylist(playlistTracks);
        if (isShuffleEnabled) {
          const shuffled = shuffleArray(playlistTracks);
          setPlaylist(shuffled);
          // Find index of current track in shuffled playlist
          const idx = shuffled.findIndex(t => t.trackId === trackId);
          setCurrentIndex(idx);
        } else {
          setPlaylist(playlistTracks);
          setCurrentIndex(trackIndex >= 0 ? trackIndex : playlistTracks.findIndex(t => t.trackId === trackId));
        }
      } else {
        setCurrentIndex(-1);
      }
      
      setCurrentTrackId(trackId);
      setCurrentUrl(url);
      setIsPlaying(true);
    }
  };

  const pauseTrack = () => {
    setIsPlaying(false);
  };

  const stopTrack = () => {
    setCurrentTrackId(null);
    setCurrentUrl('');
    setIsPlaying(false);
  };

  const playNext = () => {
    if (playlist.length === 0 || currentIndex < 0) return;

    let nextIndex = currentIndex + 1;
    
    if (nextIndex >= playlist.length) {
      if (repeatMode === REPEAT_MODES.ALL) {
        nextIndex = 0; // Loop back to start
      } else {
        // End of playlist
        stopTrack();
        return;
      }
    }

    const nextTrack = playlist[nextIndex];
    if (nextTrack) {
      setCurrentIndex(nextIndex);
      setCurrentTrackId(nextTrack.trackId);
      setCurrentUrl(nextTrack.previewUrl);
      setIsPlaying(true);
    }
  };

  const playPrevious = () => {
    if (playlist.length === 0 || currentIndex < 0) return;

    let prevIndex = currentIndex - 1;
    
    if (prevIndex < 0) {
      if (repeatMode === REPEAT_MODES.ALL) {
        prevIndex = playlist.length - 1; // Loop to end
      } else {
        return; // Stay at first track
      }
    }

    const prevTrack = playlist[prevIndex];
    if (prevTrack) {
      setCurrentIndex(prevIndex);
      setCurrentTrackId(prevTrack.trackId);
      setCurrentUrl(prevTrack.previewUrl);
      setIsPlaying(true);
    }
  };

  const toggleShuffle = async () => {
    const newShuffleState = !isShuffleEnabled;
    setIsShuffleEnabled(newShuffleState);
    
    try {
      await AsyncStorage.setItem('shuffle_enabled', String(newShuffleState));
    } catch (error) {
      console.log('Error saving shuffle preference:', error);
    }

    // Re-arrange playlist if there is one
    if (playlist.length > 0) {
      if (newShuffleState) {
        // Shuffle the playlist
        const shuffled = shuffleArray(originalPlaylist.length > 0 ? originalPlaylist : playlist);
        setPlaylist(shuffled);
        // Update current index
        const idx = shuffled.findIndex(t => t.trackId === currentTrackId);
        setCurrentIndex(idx);
      } else {
        // Restore original order
        const original = originalPlaylist.length > 0 ? originalPlaylist : playlist;
        setPlaylist(original);
        // Update current index
        const idx = original.findIndex(t => t.trackId === currentTrackId);
        setCurrentIndex(idx);
      }
    }
  };

  const toggleRepeat = async () => {
    let newMode;
    if (repeatMode === REPEAT_MODES.OFF) {
      newMode = REPEAT_MODES.ALL;
    } else if (repeatMode === REPEAT_MODES.ALL) {
      newMode = REPEAT_MODES.ONE;
    } else {
      newMode = REPEAT_MODES.OFF;
    }
    
    setRepeatMode(newMode);
    
    try {
      await AsyncStorage.setItem('repeat_mode', newMode);
    } catch (error) {
      console.log('Error saving repeat preference:', error);
    }
  };

  const value = {
    currentTrackId,
    isPlaying,
    isShuffleEnabled,
    repeatMode,
    currentIndex,
    playlist,
    playTrack,
    pauseTrack,
    stopTrack,
    playNext,
    playPrevious,
    toggleShuffle,
    toggleRepeat,
  };

  return <AudioContext.Provider value={value}>{children}</AudioContext.Provider>;
};

export const useAudio = () => {
  const context = useContext(AudioContext);
  if (!context) {
    throw new Error('useAudio must be used within AudioProvider');
  }
  return context;
};
