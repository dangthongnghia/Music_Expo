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
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useSearchTracks } from './services/queryService';
import TrackCard from './components/TrackCard';
import SearchHistory from './components/SearchHistory';
import PlaylistsView from './components/PlaylistsView';
import CreatePlaylistModal from './components/CreatePlaylistModal';
import AddToPlaylistModal from './components/AddToPlaylistModal';
import PlaylistDetailModal from './components/PlaylistDetailModal';
import PlayerControls from './components/PlayerControls';

import { getFavorites, saveFavorite, removeFavorite } from './services/favoritesService';
import { 
  getSearchHistory, 
  addSearchTerm, 
  removeSearchTerm, 
  clearSearchHistory 
} from './services/searchHistoryService';
import {
  getPlaylists,
  createPlaylist,
  updatePlaylist,
  deletePlaylist,
  addTrackToPlaylist,
  removeTrackFromPlaylist,
} from './services/playlistService';
import { triggerHaptic } from './utils/haptics';
import { AudioProvider } from './contexts/AudioContext';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import ThemeToggle from './components/ThemeToggle';

function AppContent() {
  const { theme, isDark } = useTheme();
  const [view, setView] = useState('search'); // 'search' | 'favorites' | 'playlists' | 'settings'
  const [query, setQuery] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [favorites, setFavorites] = useState([]);
  const [searchHistory, setSearchHistory] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [selectedGenre, setSelectedGenre] = useState('all');
  const [showHistory, setShowHistory] = useState(false);
  
  // Playlist modals
  const [showCreatePlaylist, setShowCreatePlaylist] = useState(false);
  const [showAddToPlaylist, setShowAddToPlaylist] = useState(false);
  const [showPlaylistDetail, setShowPlaylistDetail] = useState(false);
  const [selectedTrack, setSelectedTrack] = useState(null);
  const [selectedPlaylist, setSelectedPlaylist] = useState(null);

  const { data: tracks, isLoading, error } = useSearchTracks(searchTerm);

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
    loadSearchHistory();
    loadPlaylists();
    setSearchTerm(genres[0].query);
  }, []);

  const loadFavorites = async () => {
    const favs = await getFavorites();
    setFavorites(favs);
  };

  const loadSearchHistory = async () => {
    const history = await getSearchHistory();
    setSearchHistory(history);
  };

  const loadPlaylists = async () => {
    const lists = await getPlaylists();
    setPlaylists(lists);
  };

  const handleSearch = async (q = null, saveToHistory = false) => {
    const term = q !== null ? q : query;
    if (!term || !term.trim()) return;
    
    setShowHistory(false);
    setSearchTerm(term);
      
    // Save to search history if it's a user search (not genre)
    if (saveToHistory && q === null) {
      const updatedHistory = await addSearchTerm(term);
      setSearchHistory(updatedHistory);
    }
  };

  const handleSearchFromHistory = async (term) => {
    setQuery(term);
    setSelectedGenre('all');
    setSearchTerm(term);
  };

  const handleRemoveHistoryTerm = async (term) => {
    const updated = await removeSearchTerm(term);
    setSearchHistory(updated);
  };

  const handleClearHistory = async () => {
    const updated = await clearSearchHistory();
    setSearchHistory(updated);
  };

  const handleGenreSelect = (genre) => {
    triggerHaptic('light');
    setSelectedGenre(genre.id);
    setQuery('');
    setSearchTerm(genre.query);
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

  // Playlist handlers
  const handleCreatePlaylist = async (name, description) => {
    const updated = await createPlaylist(name, description);
    setPlaylists(updated);
    triggerHaptic('success');
  };

  const handleDeletePlaylist = async (playlistId) => {
    const updated = await deletePlaylist(playlistId);
    setPlaylists(updated);
    triggerHaptic('success');
  };

  const handleEditPlaylist = async (playlist) => {
    setSelectedPlaylist(playlist);
    setShowCreatePlaylist(true);
  };

  const handleSelectPlaylist = (playlist) => {
    setSelectedPlaylist(playlist);
    setShowPlaylistDetail(true);
  };

  const handleAddToPlaylist = (track) => {
    setSelectedTrack(track);
    setShowAddToPlaylist(true);
  };

  const handleAddTrackToPlaylists = async (track, playlistIds) => {
    // Get current playlists with this track
    const currentPlaylists = playlists
      .filter(p => p.tracks.some(t => t.trackId === track.trackId))
      .map(p => p.id);

    // Add to new playlists
    const toAdd = playlistIds.filter(id => !currentPlaylists.includes(id));
    for (const id of toAdd) {
      await addTrackToPlaylist(id, track);
    }

    // Remove from deselected playlists
    const toRemove = currentPlaylists.filter(id => !playlistIds.includes(id));
    for (const id of toRemove) {
      await removeTrackFromPlaylist(id, track.trackId);
    }

    await loadPlaylists();
    triggerHaptic('success');
  };

  const handleRemoveTrackFromPlaylist = async (playlistId, trackId) => {
    await removeTrackFromPlaylist(playlistId, trackId);
    await loadPlaylists();
    
    // Update selected playlist if viewing detail
    if (selectedPlaylist && selectedPlaylist.id === playlistId) {
      const updated = await getPlaylists();
      const playlist = updated.find(p => p.id === playlistId);
      setSelectedPlaylist(playlist);
    }
    
    triggerHaptic('success');
  };

  // Render genre pills
  const renderGenrePills = () => (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.genreScroll}>
      {genres.map(g => (
        <TouchableOpacity
          key={g.id}
          onPress={() => handleGenreSelect(g)}
          style={[
            styles.genrePill, 
            { backgroundColor: theme.backgroundTertiary, borderColor: theme.border },
            selectedGenre === g.id && [styles.genrePillActive, { backgroundColor: theme.primary, borderColor: theme.primary }]
          ]}
        >
          <Text style={[
            styles.genreText, 
            { color: theme.textSecondary },
            selectedGenre === g.id && [styles.genreTextActive, { color: '#fff' }]
          ]}>{g.label}</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  // Header for search FlatList
  const renderSearchHeader = () => (
    <View>
      {renderGenrePills()}
      
      {/* Search History */}
      {showHistory && searchHistory.length > 0 && (
        <SearchHistory
          history={searchHistory}
          onSelectTerm={handleSearchFromHistory}
          onRemoveTerm={handleRemoveHistoryTerm}
          onClearAll={handleClearHistory}
        />
      )}
      
      {isLoading && <ActivityIndicator color={theme.primary} size="large" style={{ marginTop: 30 }} />}
      {error ? <Text style={[styles.error, { color: theme.error }]}>{error.message}</Text> : null}
    </View>
  );

  // Empty component for search
  const renderEmptySearch = () => {
    if (isLoading) return null;
    return <Text style={[styles.emptyText, { color: theme.textSecondary }]}>No tracks found. Try another query.</Text>;
  };

  // Empty component for favorites
  const renderEmptyFavorites = () => (
    <Text style={[styles.emptyText, { color: theme.textSecondary }]}>No favorites yet. Add some tracks!</Text>
  );

  return (
    <SafeAreaProvider>
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
        <StatusBar
          barStyle={isDark ? 'light-content' : 'dark-content'}
          backgroundColor={isDark ? theme.background : (Platform.OS === 'android' ? theme.primary : theme.background)}
        />

      {/* Unified Header */}
      <View style={[styles.header, { backgroundColor: theme.background }]}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Music Finder</Text>
        <View style={[styles.searchRow, { backgroundColor: theme.card }]}>
          <Ionicons name="search" size={22} color={theme.textSecondary} style={{ marginLeft: 12 }} />
          <TextInput
            style={[styles.searchInput, { color: theme.text }]}
            placeholder="Search for artists, tracks, and more"
            placeholderTextColor={theme.placeholder}
            value={query}
            onChangeText={setQuery}
            onFocus={() => setShowHistory(true)}
            onBlur={() => setTimeout(() => setShowHistory(false), 200)}
            onSubmitEditing={() => handleSearch(null, true)}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')} style={{ padding: 8 }}>
              <Ionicons name="close-circle" size={20} color={theme.textTertiary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={[styles.tabs, { backgroundColor: theme.backgroundSecondary, borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => handleViewChange('search')} style={[styles.tab, view === 'search' && [styles.tabActive, { borderBottomColor: theme.primary }]]}>
          <Ionicons 
            name={Platform.OS === 'ios' ? 'search' : 'search'} 
            size={20} 
            color={view === 'search' ? theme.primary : theme.tabInactive} 
          />
          <Text style={[styles.tabText, { color: theme.tabInactive }, view === 'search' && { color: theme.tabActive }]}>Search</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => handleViewChange('favorites')} style={[styles.tab, view === 'favorites' && [styles.tabActive, { borderBottomColor: theme.primary }]]}>
          <Ionicons 
            name={Platform.OS === 'ios' ? 'heart' : 'heart'} 
            size={20} 
            color={view === 'favorites' ? theme.primary : theme.tabInactive} 
          />
          <Text style={[styles.tabText, { color: theme.tabInactive }, view === 'favorites' && { color: theme.tabActive }]}>Favorites ({favorites.length})</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => handleViewChange('playlists')} style={[styles.tab, view === 'playlists' && [styles.tabActive, { borderBottomColor: theme.primary }]]}>
          <Ionicons 
            name={Platform.OS === 'ios' ? 'albums' : 'albums'} 
            size={20} 
            color={view === 'playlists' ? theme.primary : theme.tabInactive} 
          />
          <Text style={[styles.tabText, { color: theme.tabInactive }, view === 'playlists' && { color: theme.tabActive }]}>Playlists ({playlists.length})</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => handleViewChange('settings')} style={[styles.tab, view === 'settings' && [styles.tabActive, { borderBottomColor: theme.primary }]]}>
          <Ionicons 
            name={Platform.OS === 'ios' ? 'settings' : 'settings'} 
            size={20} 
            color={view === 'settings' ? theme.primary : theme.tabInactive} 
          />
          <Text style={[styles.tabText, { color: theme.tabInactive }, view === 'settings' && { color: theme.tabActive }]}>Settings</Text>
        </TouchableOpacity>
      </View>

        {view === 'search' ? (
          <FlatList
            data={tracks || []}
            keyExtractor={(item, idx) => item.trackId ? String(item.trackId) : String(idx)}
            ListHeaderComponent={renderSearchHeader}
            ListEmptyComponent={renderEmptySearch}
            renderItem={({ item, index }) => (
              <TrackCard 
                track={item} 
                isFav={isFavorited(item.trackId)} 
                onToggleFavorite={toggleFavorite}
                onAddToPlaylist={handleAddToPlaylist}
                playlist={tracks || []}
                trackIndex={index}
              />
            )}
            ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
            contentContainerStyle={styles.body}
          />
        ) : view === 'favorites' ? (
          <FlatList
            data={favorites}
            keyExtractor={(item, idx) => item.trackId ? String(item.trackId) : String(idx)}
            ListEmptyComponent={renderEmptyFavorites}
            renderItem={({ item, index }) => (
              <TrackCard 
                track={item} 
                isFav={true} 
                onToggleFavorite={toggleFavorite}
                onAddToPlaylist={handleAddToPlaylist}
                playlist={favorites}
                trackIndex={index}
              />
            )}
            ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
            contentContainerStyle={styles.body}
          />
        ) : view === 'playlists' ? (
          <PlaylistsView
            playlists={playlists}
            onCreatePlaylist={() => setShowCreatePlaylist(true)}
            onSelectPlaylist={handleSelectPlaylist}
            onDeletePlaylist={handleDeletePlaylist}
            onEditPlaylist={handleEditPlaylist}
            favorites={favorites}
            onToggleFavorite={toggleFavorite}
            onAddToPlaylist={handleAddToPlaylist}
          />
        ) : (
          <ScrollView contentContainerStyle={styles.body}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>⚙️ Settings</Text>
            <ThemeToggle />
            <View style={[styles.infoCard, { backgroundColor: theme.card }]}>
              <Text style={[styles.infoText, { color: theme.textSecondary }]}>
                🎵 Music Finder App{'\n'}
                Version 1.0.0{'\n\n'}
                Features:{'\n'}
                • Search iTunes music catalog{'\n'}
                • Save favorites{'\n'}
                • Create playlists{'\n'}
                • Shuffle & repeat modes{'\n'}
                • Share tracks{'\n'}
                • Dark mode theme
              </Text>
            </View>
          </ScrollView>
        )}
      </SafeAreaView>

      {/* Player Controls */}
      <PlayerControls />

      {/* Playlist Modals */}
      <CreatePlaylistModal
        visible={showCreatePlaylist}
        onClose={() => setShowCreatePlaylist(false)}
        onCreatePlaylist={handleCreatePlaylist}
      />

      <AddToPlaylistModal
        visible={showAddToPlaylist}
        onClose={() => setShowAddToPlaylist(false)}
        track={selectedTrack}
        playlists={playlists}
        onAddToPlaylist={handleAddTrackToPlaylists}
        onCreateNew={() => {
          setShowAddToPlaylist(false);
          setShowCreatePlaylist(true);
        }}
      />

      <PlaylistDetailModal
        visible={showPlaylistDetail}
        onClose={() => setShowPlaylistDetail(false)}
        playlist={selectedPlaylist}
        onRemoveTrack={handleRemoveTrackFromPlaylist}
        favorites={favorites}
        onToggleFavorite={toggleFavorite}
        onAddToPlaylist={handleAddToPlaylist}
      />
    </SafeAreaProvider>
  );
}

const queryClient = new QueryClient();

export default function App() {
  return (
    <ThemeProvider>
      <AudioProvider>
        <QueryClientProvider client={queryClient}>
          <AppContent />
        </QueryClientProvider>
      </AudioProvider>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  // === Common Styles ===
  container: {
    flex: 1,
  },
  body: {
    padding: 16,
    paddingBottom: 40,
  },
  error: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 15,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 40,
    fontSize: 16,
  },

  // === New Unified Header ===
  header: {
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + 16 : 60,
    paddingBottom: 16,
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 16,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'sans-serif-black',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingRight: 8,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 14,
    paddingHorizontal: 12,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'sans-serif',
  },

  // === Tabs ===
  tabs: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  tab: {
    alignItems: 'center',
    padding: 8,
    borderRadius: 12,
    minWidth: 80,
  },
  tabActive: {
    transform: [{ scale: 1.1 }],
  },
  tabText: {
    fontSize: 12,
    marginTop: 4,
    fontWeight: '600',
  },

  // === Genre Pills ===
  genreScroll: {
    paddingHorizontal: 20,
    marginBottom: 20,
    marginTop: 8,
  },
  genrePill: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 24,
    marginRight: 12,
    borderWidth: 1.5,
  },
  genrePillActive: {
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  genreText: {
    fontSize: 15,
    fontWeight: '700',
  },
  genreTextActive: {},


  // === Settings ===
  sectionTitle: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 20,
  },
  infoCard: {
    padding: 20,
    borderRadius: 12,
    marginTop: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  infoText: {
    fontSize: 15,
    lineHeight: 24,
  },
});
