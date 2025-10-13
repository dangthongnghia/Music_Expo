// Simple favorites service using AsyncStorage
import AsyncStorage from '@react-native-async-storage/async-storage';

const FAVORITES_KEY = '@music_favorites';

export const getFavorites = async () => {
  try {
    const data = await AsyncStorage.getItem(FAVORITES_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error('Failed to load favorites', e);
    return [];
  }
};

export const saveFavorite = async (track) => {
  try {
    const favorites = await getFavorites();
    // Check if already exists
    const exists = favorites.some(f => f.trackId === track.trackId);
    if (exists) return favorites;
    
    const updated = [...favorites, track];
    await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.error('Failed to save favorite', e);
    return [];
  }
};

export const removeFavorite = async (trackId) => {
  try {
    const favorites = await getFavorites();
    const updated = favorites.filter(f => f.trackId !== trackId);
    await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.error('Failed to remove favorite', e);
    return [];
  }
};

export const isFavorite = async (trackId) => {
  const favorites = await getFavorites();
  return favorites.some(f => f.trackId === trackId);
};

export default { getFavorites, saveFavorite, removeFavorite, isFavorite };
