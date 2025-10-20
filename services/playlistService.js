import AsyncStorage from '@react-native-async-storage/async-storage';

const PLAYLISTS_KEY = '@music_app:playlists';

/**
 * Get all playlists
 */
export const getPlaylists = async () => {
  try {
    const data = await AsyncStorage.getItem(PLAYLISTS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error getting playlists:', error);
    return [];
  }
};

/**
 * Create a new playlist
 * @param {string} name - Playlist name
 * @param {string} description - Playlist description
 */
export const createPlaylist = async (name, description = '') => {
  try {
    const playlists = await getPlaylists();
    
    const newPlaylist = {
      id: Date.now().toString(),
      name: name.trim(),
      description: description.trim(),
      tracks: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    const updated = [...playlists, newPlaylist];
    await AsyncStorage.setItem(PLAYLISTS_KEY, JSON.stringify(updated));
    return updated;
  } catch (error) {
    console.error('Error creating playlist:', error);
    return [];
  }
};

/**
 * Update playlist details
 * @param {string} playlistId - Playlist ID
 * @param {object} updates - Updates to apply
 */
export const updatePlaylist = async (playlistId, updates) => {
  try {
    const playlists = await getPlaylists();
    const updated = playlists.map(playlist => {
      if (playlist.id === playlistId) {
        return {
          ...playlist,
          ...updates,
          updatedAt: new Date().toISOString(),
        };
      }
      return playlist;
    });
    
    await AsyncStorage.setItem(PLAYLISTS_KEY, JSON.stringify(updated));
    return updated;
  } catch (error) {
    console.error('Error updating playlist:', error);
    return [];
  }
};

/**
 * Delete a playlist
 * @param {string} playlistId - Playlist ID
 */
export const deletePlaylist = async (playlistId) => {
  try {
    const playlists = await getPlaylists();
    const updated = playlists.filter(p => p.id !== playlistId);
    await AsyncStorage.setItem(PLAYLISTS_KEY, JSON.stringify(updated));
    return updated;
  } catch (error) {
    console.error('Error deleting playlist:', error);
    return [];
  }
};

/**
 * Add track to playlist
 * @param {string} playlistId - Playlist ID
 * @param {object} track - Track to add
 */
export const addTrackToPlaylist = async (playlistId, track) => {
  try {
    const playlists = await getPlaylists();
    const updated = playlists.map(playlist => {
      if (playlist.id === playlistId) {
        // Check if track already exists
        const exists = playlist.tracks.some(t => t.trackId === track.trackId);
        if (exists) {
          return playlist;
        }
        
        return {
          ...playlist,
          tracks: [...playlist.tracks, track],
          updatedAt: new Date().toISOString(),
        };
      }
      return playlist;
    });
    
    await AsyncStorage.setItem(PLAYLISTS_KEY, JSON.stringify(updated));
    return updated;
  } catch (error) {
    console.error('Error adding track to playlist:', error);
    return [];
  }
};

/**
 * Remove track from playlist
 * @param {string} playlistId - Playlist ID
 * @param {number} trackId - Track ID
 */
export const removeTrackFromPlaylist = async (playlistId, trackId) => {
  try {
    const playlists = await getPlaylists();
    const updated = playlists.map(playlist => {
      if (playlist.id === playlistId) {
        return {
          ...playlist,
          tracks: playlist.tracks.filter(t => t.trackId !== trackId),
          updatedAt: new Date().toISOString(),
        };
      }
      return playlist;
    });
    
    await AsyncStorage.setItem(PLAYLISTS_KEY, JSON.stringify(updated));
    return updated;
  } catch (error) {
    console.error('Error removing track from playlist:', error);
    return [];
  }
};

/**
 * Get a specific playlist
 * @param {string} playlistId - Playlist ID
 */
export const getPlaylist = async (playlistId) => {
  try {
    const playlists = await getPlaylists();
    return playlists.find(p => p.id === playlistId) || null;
  } catch (error) {
    console.error('Error getting playlist:', error);
    return null;
  }
};

/**
 * Check if track is in any playlist
 * @param {number} trackId - Track ID
 */
export const getPlaylistsWithTrack = async (trackId) => {
  try {
    const playlists = await getPlaylists();
    return playlists.filter(playlist => 
      playlist.tracks.some(t => t.trackId === trackId)
    );
  } catch (error) {
    console.error('Error checking playlists with track:', error);
    return [];
  }
};
