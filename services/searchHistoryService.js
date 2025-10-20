import AsyncStorage from '@react-native-async-storage/async-storage';

const SEARCH_HISTORY_KEY = '@music_app:search_history';
const MAX_HISTORY_ITEMS = 10;

/**
 * Get search history from storage
 */
export const getSearchHistory = async () => {
  try {
    const data = await AsyncStorage.getItem(SEARCH_HISTORY_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error getting search history:', error);
    return [];
  }
};

/**
 * Add a search term to history
 * @param {string} term - Search term to add
 */
export const addSearchTerm = async (term) => {
  try {
    if (!term || !term.trim()) return;
    
    const history = await getSearchHistory();
    
    // Remove duplicate if exists
    const filtered = history.filter(item => 
      item.term.toLowerCase() !== term.toLowerCase()
    );
    
    // Add new term at the beginning
    const newHistory = [
      {
        term: term.trim(),
        timestamp: new Date().toISOString(),
      },
      ...filtered,
    ].slice(0, MAX_HISTORY_ITEMS); // Keep only MAX_HISTORY_ITEMS
    
    await AsyncStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(newHistory));
    return newHistory;
  } catch (error) {
    console.error('Error adding search term:', error);
    return [];
  }
};

/**
 * Remove a specific search term from history
 * @param {string} term - Search term to remove
 */
export const removeSearchTerm = async (term) => {
  try {
    const history = await getSearchHistory();
    const filtered = history.filter(item => item.term !== term);
    await AsyncStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(filtered));
    return filtered;
  } catch (error) {
    console.error('Error removing search term:', error);
    return [];
  }
};

/**
 * Clear all search history
 */
export const clearSearchHistory = async () => {
  try {
    await AsyncStorage.removeItem(SEARCH_HISTORY_KEY);
    return [];
  } catch (error) {
    console.error('Error clearing search history:', error);
    return [];
  }
};

/**
 * Get filtered suggestions based on current input
 * @param {string} input - Current search input
 */
export const getSearchSuggestions = async (input) => {
  try {
    if (!input || !input.trim()) {
      return await getSearchHistory();
    }
    
    const history = await getSearchHistory();
    const lowerInput = input.toLowerCase();
    
    return history.filter(item => 
      item.term.toLowerCase().includes(lowerInput)
    );
  } catch (error) {
    console.error('Error getting search suggestions:', error);
    return [];
  }
};
