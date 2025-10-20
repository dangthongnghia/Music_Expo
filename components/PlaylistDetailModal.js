import React from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import TrackCard from './TrackCard';

const PlaylistDetailModal = ({ 
  visible, 
  playlist, 
  onClose,
  favorites,
  onToggleFavorite,
  onRemoveTrack,
  onAddToPlaylist,
}) => {
  if (!playlist) return null;

  const renderHeader = () => (
    <View style={styles.playlistHeader}>
      <View style={styles.playlistIconLarge}>
        <Ionicons name="musical-notes" size={48} color="#fff" />
      </View>
      <Text style={styles.playlistTitle}>{playlist.name}</Text>
      {playlist.description ? (
        <Text style={styles.playlistDesc}>{playlist.description}</Text>
      ) : null}
      <Text style={styles.playlistMeta}>
        {playlist.tracks.length} {playlist.tracks.length === 1 ? 'track' : 'tracks'}
      </Text>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="musical-note-outline" size={64} color="#ccc" />
      <Text style={styles.emptyText}>No tracks in this playlist</Text>
      <Text style={styles.emptySubtext}>Add some tracks to get started</Text>
    </View>
  );

  const isFavorited = (trackId) => favorites.some(f => f.trackId === trackId);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.container} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.backBtn}>
            <Ionicons 
              name="arrow-back" 
              size={28} 
              color={Platform.OS === 'ios' ? '#007AFF' : '#4facfe'} 
            />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Playlist</Text>
          <View style={{ width: 28 }} />
        </View>

        {/* Tracks List */}
        <FlatList
          data={playlist.tracks}
          keyExtractor={(item, idx) => item.trackId ? String(item.trackId) : String(idx)}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={renderEmpty}
          renderItem={({ item, index }) => (
            <View style={styles.trackItem}>
              <TrackCard 
                track={item} 
                isFav={isFavorited(item.trackId)} 
                onToggleFavorite={onToggleFavorite}
                onAddToPlaylist={onAddToPlaylist}
                playlist={playlist.tracks}
                trackIndex={index}
              />
              <TouchableOpacity
                style={styles.removeBtn}
                onPress={() => onRemoveTrack(playlist.id, item.trackId)}
              >
                <Ionicons name="close-circle" size={24} color="#ff4d4f" />
              </TouchableOpacity>
            </View>
          )}
          ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
          contentContainerStyle={styles.listContent}
        />
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Platform.OS === 'ios' ? '#f2f2f7' : '#fafafa',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#fff',
    ...Platform.select({
      ios: {
        borderBottomWidth: 0.5,
        borderBottomColor: '#d1d1d6',
      },
      android: {
        elevation: 4,
      },
    }),
  },
  backBtn: {
    padding: 8,
  },
  headerTitle: {
    fontSize: Platform.OS === 'ios' ? 17 : 18,
    fontWeight: Platform.OS === 'ios' ? '600' : '700',
    color: '#000',
  },
  playlistHeader: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 20,
  },
  playlistIconLarge: {
    width: 120,
    height: 120,
    borderRadius: Platform.OS === 'ios' ? 24 : 60,
    backgroundColor: Platform.OS === 'ios' ? '#007AFF' : '#4facfe',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    ...Platform.select({
      ios: {
        shadowColor: Platform.OS === 'ios' ? '#007AFF' : '#4facfe',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  playlistTitle: {
    fontSize: Platform.OS === 'ios' ? 28 : 26,
    fontWeight: '700',
    color: '#000',
    textAlign: 'center',
    marginBottom: 8,
    letterSpacing: Platform.OS === 'ios' ? -0.5 : 0,
  },
  playlistDesc: {
    fontSize: Platform.OS === 'ios' ? 15 : 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 12,
    paddingHorizontal: 20,
  },
  playlistMeta: {
    fontSize: Platform.OS === 'ios' ? 14 : 13,
    color: '#999',
  },
  listContent: {
    padding: Platform.OS === 'ios' ? 16 : 20,
    paddingBottom: 40,
  },
  trackItem: {
    position: 'relative',
  },
  removeBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 2,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: Platform.OS === 'ios' ? 18 : 17,
    fontWeight: '600',
    color: '#999',
    marginTop: 20,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: Platform.OS === 'ios' ? 14 : 13,
    color: '#ccc',
    textAlign: 'center',
  },
});

export default PlaylistDetailModal;
