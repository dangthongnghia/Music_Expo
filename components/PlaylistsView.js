import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Platform,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import TrackCard from './TrackCard';
import { triggerHaptic } from '../utils/haptics';

const PlaylistCard = ({ playlist, onPress, onDelete, onEdit }) => {
  const trackCount = playlist.tracks.length;

  const handleDelete = () => {
    triggerHaptic('warning');
    Alert.alert(
      'Delete Playlist',
      `Are you sure you want to delete "${playlist.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => onDelete(playlist.id)
        },
      ]
    );
  };

  return (
    <TouchableOpacity 
      style={styles.playlistCard}
      onPress={() => onPress(playlist)}
      activeOpacity={0.7}
    >
      <View style={styles.playlistIcon}>
        <Ionicons name="musical-notes" size={32} color="#fff" />
        <View style={styles.trackCountBadge}>
          <Text style={styles.trackCountText}>{trackCount}</Text>
        </View>
      </View>

      <View style={styles.playlistInfo}>
        <Text style={styles.playlistName} numberOfLines={1}>{playlist.name}</Text>
        {playlist.description ? (
          <Text style={styles.playlistDescription} numberOfLines={2}>
            {playlist.description}
          </Text>
        ) : null}
        <Text style={styles.playlistMeta}>
          {trackCount} {trackCount === 1 ? 'track' : 'tracks'}
        </Text>
      </View>

      <View style={styles.playlistActions}>
        <TouchableOpacity 
          onPress={() => {
            triggerHaptic('light');
            onEdit(playlist);
          }}
          style={styles.actionBtn}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="create-outline" size={20} color="#666" />
        </TouchableOpacity>
        
        <TouchableOpacity 
          onPress={handleDelete}
          style={styles.actionBtn}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="trash-outline" size={20} color="#ff4d4f" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

const PlaylistsView = ({ 
  playlists, 
  onCreatePlaylist, 
  onSelectPlaylist, 
  onDeletePlaylist,
  onEditPlaylist,
  favorites,
  onToggleFavorite,
  onAddToPlaylist,
}) => {
  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="musical-notes-outline" size={80} color="#ccc" />
      <Text style={styles.emptyTitle}>No Playlists Yet</Text>
      <Text style={styles.emptyText}>Create your first playlist to organize your music</Text>
      <TouchableOpacity style={styles.createFirstBtn} onPress={onCreatePlaylist}>
        <Ionicons name="add-circle" size={24} color="#fff" />
        <Text style={styles.createFirstBtnText}>Create Playlist</Text>
      </TouchableOpacity>
    </View>
  );

  const renderHeader = () => (
    <View style={styles.header}>
      <View>
        <Text style={styles.headerTitle}>My Playlists</Text>
        <Text style={styles.headerSubtitle}>
          {playlists.length} {playlists.length === 1 ? 'playlist' : 'playlists'}
        </Text>
      </View>
      <TouchableOpacity style={styles.createBtn} onPress={onCreatePlaylist}>
        <Ionicons name="add" size={24} color="#fff" />
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={playlists}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <PlaylistCard
            playlist={item}
            onPress={onSelectPlaylist}
            onDelete={onDeletePlaylist}
            onEdit={onEditPlaylist}
          />
        )}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    padding: Platform.OS === 'ios' ? 16 : 20,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: Platform.OS === 'ios' ? 28 : 26,
    fontWeight: '700',
    color: '#000',
    letterSpacing: Platform.OS === 'ios' ? -0.5 : 0,
  },
  headerSubtitle: {
    fontSize: Platform.OS === 'ios' ? 15 : 14,
    color: '#666',
    marginTop: 4,
  },
  createBtn: {
    backgroundColor: Platform.OS === 'ios' ? '#007AFF' : '#4facfe',
    width: 48,
    height: 48,
    borderRadius: Platform.OS === 'ios' ? 24 : 28,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: Platform.OS === 'ios' ? '#007AFF' : '#4facfe',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  playlistCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: Platform.OS === 'ios' ? 16 : 12,
    padding: 16,
    alignItems: 'center',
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
  playlistIcon: {
    width: 64,
    height: 64,
    borderRadius: Platform.OS === 'ios' ? 12 : 32,
    backgroundColor: Platform.OS === 'ios' ? '#007AFF' : '#4facfe',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  trackCountBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    backgroundColor: '#ff4d4f',
    borderRadius: 12,
    minWidth: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
    borderWidth: 2,
    borderColor: '#fff',
  },
  trackCountText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#fff',
  },
  playlistInfo: {
    flex: 1,
  },
  playlistName: {
    fontSize: Platform.OS === 'ios' ? 18 : 17,
    fontWeight: '700',
    color: '#000',
    marginBottom: 4,
  },
  playlistDescription: {
    fontSize: Platform.OS === 'ios' ? 14 : 13,
    color: '#666',
    marginBottom: 4,
  },
  playlistMeta: {
    fontSize: Platform.OS === 'ios' ? 13 : 12,
    color: '#999',
  },
  playlistActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionBtn: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: Platform.OS === 'ios' ? 20 : 19,
    fontWeight: '700',
    color: '#333',
    marginTop: 20,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: Platform.OS === 'ios' ? 15 : 14,
    color: '#999',
    textAlign: 'center',
    marginBottom: 24,
  },
  createFirstBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Platform.OS === 'ios' ? '#007AFF' : '#4facfe',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: Platform.OS === 'ios' ? 12 : 28,
    gap: 10,
    ...Platform.select({
      android: {
        elevation: 3,
      },
    }),
  },
  createFirstBtnText: {
    fontSize: Platform.OS === 'ios' ? 16 : 15,
    fontWeight: '600',
    color: '#fff',
  },
});

export default PlaylistsView;
