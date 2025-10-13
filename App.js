import React, { useEffect, useState } from 'react';
import {
  Text,
  StyleSheet,
  View,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
  ScrollView,
  Platform,
  StatusBar,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import TrackCard from './components/TrackCard';
import { searchTracks } from './services/musicService';
import { getFavorites, saveFavorite, removeFavorite } from './services/favoritesService';
import { triggerHaptic } from './utils/haptics';
import { AudioProvider } from './contexts/AudioContext';

function AppContent() {
  const [view, setView] = useState('search'); // 'search' | 'favorites'
  const [query, setQuery] = useState('');
  const [tracks, setTracks] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('all');

  const genres = [
    { id: 'all', label: 'All', query: 'top songs 2024' },
    { id: 'pop', label: 'Pop', query: 'pop music' },
    { id: 'rock', label: 'Rock', query: 'rock music' },
    { id: 'hiphop', label: 'Hip Hop', query: 'hip hop' },
    { id: 'jazz', label: 'Jazz', query: 'jazz music' },
    { id: 'electronic', label: 'Electronic', query: 'electronic music' },
  ];

  useEffect(() => {
    loadFavorites();
    handleSearch(genres[0].query);
  }, []);

  const loadFavorites = async () => {
    const favs = await getFavorites();
    setFavorites(favs);
  };

  const handleSearch = async (q = null) => {
    const term = q !== null ? q : query;
    if (!term || !term.trim()) return;
    setLoading(true);
    setError('');
    try {
      const results = await searchTracks(term);
      setTracks(results);
    } catch (err) {
      setError(err.message || 'Failed to search tracks');
      setTracks([]);
    } finally {
      setLoading(false);
    }
  };

  const handleGenreSelect = (genre) => {
    triggerHaptic('light');
    setSelectedGenre(genre.id);
    setQuery('');
    handleSearch(genre.query);
  };

  const handleViewChange = (newView) => {
    triggerHaptic('selection');
    setView(newView);
  };

  const toggleFavorite = async (track) => {
    const isFav = favorites.some(f => f.trackId === track.trackId);
    if (isFav) {
      const updated = await removeFavorite(track.trackId);
      setFavorites(updated);
    } else {
      const updated = await saveFavorite(track);
      setFavorites(updated);
    }
  };

  const isFavorited = (trackId) => favorites.some(f => f.trackId === trackId);

  // Render genre pills
  const renderGenrePills = () => (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.genreScroll}>
      {genres.map(g => (
        <TouchableOpacity
          key={g.id}
          onPress={() => handleGenreSelect(g)}
          style={[styles.genrePill, selectedGenre === g.id && styles.genrePillActive]}
        >
          <Text style={[styles.genreText, selectedGenre === g.id && styles.genreTextActive]}>{g.label}</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  // Header for search FlatList
  const renderSearchHeader = () => (
    <View>
      {renderGenrePills()}
      {loading && <ActivityIndicator color="#4facfe" size="large" style={{ marginTop: 30 }} />}
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );

  // Empty component for search
  const renderEmptySearch = () => {
    if (loading) return null;
    return <Text style={styles.emptyText}>No tracks found. Try another query.</Text>;
  };

  // Empty component for favorites
  const renderEmptyFavorites = () => (
    <Text style={styles.emptyText}>No favorites yet. Add some tracks!</Text>
  );

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container} edges={['top']}>
        <StatusBar
          barStyle={Platform.OS === 'ios' ? 'dark-content' : 'light-content'}
          backgroundColor={Platform.OS === 'android' ? '#4facfe' : '#fff'}
        />

      {/* Platform-specific Header */}
      {Platform.OS === 'android' ? (
        <View style={styles.androidHeader}>
          <Text style={styles.androidTitle}>🎵 Music Finder</Text>
          <View style={styles.androidSearchRow}>
            <Ionicons name="search" size={20} color="#999" style={{ marginRight: 10 }} />
            <TextInput
              style={styles.androidSearchInput}
              placeholder="Search artist or track"
              placeholderTextColor="#bbb"
              value={query}
              onChangeText={setQuery}
              onSubmitEditing={() => handleSearch()}
            />
            {query.length > 0 && (
              <TouchableOpacity onPress={() => setQuery('')}>
                <Ionicons name="close-circle" size={20} color="#ccc" />
              </TouchableOpacity>
            )}
          </View>
        </View>
      ) : (
        <View style={styles.iosHeader}>
          <Text style={styles.iosTitle}>Music Finder</Text>
          <View style={styles.iosSearchRow}>
            <Ionicons name="search-outline" size={18} color="#999" />
            <TextInput
              style={styles.iosSearchInput}
              placeholder="Search artist or track"
              placeholderTextColor="#999"
              value={query}
              onChangeText={setQuery}
              onSubmitEditing={() => handleSearch()}
            />
            {query.length > 0 && (
              <TouchableOpacity onPress={() => setQuery('')}>
                <Ionicons name="close-circle" size={18} color="#aaa" />
              </TouchableOpacity>
            )}
          </View>
        </View>
      )}

      <View style={styles.tabs}>
        <TouchableOpacity onPress={() => handleViewChange('search')} style={[styles.tab, view === 'search' && styles.tabActive]}>
          <Ionicons 
            name={Platform.OS === 'ios' ? 'search' : 'search'} 
            size={20} 
            color={view === 'search' ? (Platform.OS === 'ios' ? '#007AFF' : '#4facfe') : '#999'} 
          />
          <Text style={[styles.tabText, view === 'search' && styles.tabTextActive]}>Search</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => handleViewChange('favorites')} style={[styles.tab, view === 'favorites' && styles.tabActive]}>
          <Ionicons 
            name={Platform.OS === 'ios' ? 'heart' : 'heart'} 
            size={20} 
            color={view === 'favorites' ? (Platform.OS === 'ios' ? '#007AFF' : '#4facfe') : '#999'} 
          />
          <Text style={[styles.tabText, view === 'favorites' && styles.tabTextActive]}>Favorites ({favorites.length})</Text>
        </TouchableOpacity>
      </View>

        {view === 'search' ? (
          <FlatList
            data={tracks}
            keyExtractor={(item, idx) => item.trackId ? String(item.trackId) : String(idx)}
            ListHeaderComponent={renderSearchHeader}
            ListEmptyComponent={renderEmptySearch}
            renderItem={({ item }) => (
              <TrackCard 
                track={item} 
                isFav={isFavorited(item.trackId)} 
                onToggleFavorite={toggleFavorite}
              />
            )}
            ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
            contentContainerStyle={styles.body}
          />
        ) : (
          <FlatList
            data={favorites}
            keyExtractor={(item, idx) => item.trackId ? String(item.trackId) : String(idx)}
            ListEmptyComponent={renderEmptyFavorites}
            renderItem={({ item }) => (
              <TrackCard 
                track={item} 
                isFav={true} 
                onToggleFavorite={toggleFavorite}
              />
            )}
            ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
            contentContainerStyle={styles.body}
          />
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

export default function App() {
  return (
    <AudioProvider>
      <AppContent />
    </AudioProvider>
  );
}

const styles = StyleSheet.create({
  // === Common Styles ===
  container: {
    flex: 1,
    backgroundColor: Platform.OS === 'ios' ? '#f2f2f7' : '#fafafa',
  },
  body: {
    padding: Platform.OS === 'ios' ? 16 : 20,
    paddingBottom: 40,
  },
  error: {
    color: '#ff4d4f',
    textAlign: 'center',
    marginTop: 20,
    fontSize: Platform.OS === 'ios' ? 15 : 14,
  },
  emptyText: {
    textAlign: 'center',
    color: '#666',
    marginTop: 40,
    fontSize: Platform.OS === 'ios' ? 16 : 15,
  },

  // === Android Header (Material Design) ===
  androidHeader: {
    backgroundColor: '#4facfe',
    paddingTop: StatusBar.currentHeight ? StatusBar.currentHeight + 16 : 40,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    elevation: 8,
  },
  androidTitle: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 16,
    letterSpacing: 0.5,
  },
  androidSearchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 52,
    elevation: 4,
  },
  androidSearchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    paddingVertical: 4,
  },

  // === iOS Header (Flat Design) ===
  iosHeader: {
    backgroundColor: '#fff',
    paddingTop: 50,
    paddingBottom: 12,
    paddingHorizontal: 20,
    borderBottomWidth: 0.5,
    borderBottomColor: '#d1d1d6',
  },
  iosTitle: {
    fontSize: 34,
    fontWeight: '700',
    color: '#000',
    letterSpacing: -0.5,
    marginBottom: 12,
  },
  iosSearchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f2f2f7',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 40,
  },
  iosSearchInput: {
    flex: 1,
    paddingLeft: 10,
    color: '#000',
    fontSize: 17,
    letterSpacing: -0.3,
  },

  // === Tabs (Platform-specific) ===
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    ...Platform.select({
      ios: {
        borderBottomWidth: 0.5,
        borderBottomColor: '#d1d1d6',
      },
      android: {
        elevation: 2,
        borderBottomWidth: 1,
        borderBottomColor: '#e0e0e0',
      },
    }),
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Platform.OS === 'ios' ? 14 : 12,
    gap: 8,
  },
  tabActive: {
    ...Platform.select({
      ios: {
        borderBottomWidth: 2,
        borderBottomColor: '#007AFF',
      },
      android: {
        borderBottomWidth: 3,
        borderBottomColor: '#4facfe',
      },
    }),
  },
  tabText: {
    fontSize: Platform.OS === 'ios' ? 13 : 14,
    color: '#999',
    fontWeight: Platform.OS === 'ios' ? '500' : '600',
    letterSpacing: Platform.OS === 'ios' ? -0.2 : 0,
  },
  tabTextActive: {
    color: Platform.OS === 'ios' ? '#007AFF' : '#4facfe',
    fontWeight: '600',
  },

  // === Genre Pills (Platform-specific) ===
  genreScroll: {
    marginBottom: 16,
    marginTop: 4,
  },
  genrePill: {
    paddingVertical: Platform.OS === 'ios' ? 10 : 9,
    paddingHorizontal: Platform.OS === 'ios' ? 18 : 16,
    borderRadius: Platform.OS === 'ios' ? 18 : 20,
    marginRight: 10,
    ...Platform.select({
      ios: {
        backgroundColor: '#f2f2f7',
        borderWidth: 1,
        borderColor: '#e5e5ea',
      },
      android: {
        backgroundColor: '#f0f0f0',
        elevation: 1,
      },
    }),
  },
  genrePillActive: {
    ...Platform.select({
      ios: {
        backgroundColor: '#007AFF',
        borderColor: '#007AFF',
      },
      android: {
        backgroundColor: '#4facfe',
        elevation: 3,
      },
    }),
  },
  genreText: {
    fontSize: Platform.OS === 'ios' ? 15 : 13,
    color: '#666',
    fontWeight: Platform.OS === 'ios' ? '500' : '600',
    letterSpacing: Platform.OS === 'ios' ? -0.2 : 0,
  },
  genreTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
});
