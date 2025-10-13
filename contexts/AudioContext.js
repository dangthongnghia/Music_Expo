import React, { createContext, useContext, useState, useRef, useEffect } from 'react';
import { useAudioPlayer } from 'expo-audio';

const AudioContext = createContext();

export const AudioProvider = ({ children }) => {
  const [currentTrackId, setCurrentTrackId] = useState(null);
  const [currentUrl, setCurrentUrl] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  
  // Single global player
  const player = useAudioPlayer(currentUrl);
  const playerRef = useRef(player);

  useEffect(() => {
    playerRef.current = player;
  }, [player]);

  const playTrack = (trackId, url) => {
    if (currentTrackId === trackId) {
      // Toggle play/pause for same track
      if (isPlaying) {
        playerRef.current.pause();
        setIsPlaying(false);
      } else {
        playerRef.current.play();
        setIsPlaying(true);
      }
    } else {
      // Play new track
      if (isPlaying && playerRef.current) {
        playerRef.current.pause();
      }
      setCurrentTrackId(trackId);
      setCurrentUrl(url);
      setIsPlaying(true);
      // Player will auto-play when URL changes
      setTimeout(() => {
        if (playerRef.current) {
          playerRef.current.play();
        }
      }, 100);
    }
  };

  const pauseTrack = () => {
    if (playerRef.current) {
      playerRef.current.pause();
    }
    setIsPlaying(false);
  };

  const stopTrack = () => {
    if (playerRef.current) {
      playerRef.current.pause();
    }
    setCurrentTrackId(null);
    setCurrentUrl('');
    setIsPlaying(false);
  };

  const value = {
    currentTrackId,
    isPlaying,
    playTrack,
    pauseTrack,
    stopTrack,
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
