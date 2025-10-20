import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { triggerHaptic } from '../utils/haptics';

const AddToPlaylistModal = ({ visible, track, playlists, onClose, onAddToPlaylist, onCreateNew }) => {
  const [selectedPlaylists, setSelectedPlaylists] = useState([]);

  useEffect(() => {
    if (visible && track) {
      // Pre-select playlists that already contain this track
      const existing = playlists
        .filter(p => p.tracks.some(t => t.trackId === track.trackId))
        .map(p => p.id);
      setSelectedPlaylists(existing);
    }
  }, [visible, track, playlists]);

  const togglePlaylist = (playlistId) => {
    triggerHaptic('light');
    
    if (selectedPlaylists.includes(playlistId)) {
      setSelectedPlaylists(selectedPlaylists.filter(id => id !== playlistId));
    } else {
      setSelectedPlaylists([...selectedPlaylists, playlistId]);
    }
  };

  const handleDone = () => {
    onAddToPlaylist(track, selectedPlaylists);
    onClose();
  };

  const handleCreateNew = () => {
    onClose();
    onCreateNew();
  };

  const renderPlaylistItem = ({ item }) => {
    const isSelected = selectedPlaylists.includes(item.id);
    const trackCount = item.tracks.length;

    return (
      <TouchableOpacity
        style={styles.playlistItem}
        onPress={() => togglePlaylist(item.id)}
        activeOpacity={0.7}
      >
        <View style={[styles.playlistIcon, isSelected && styles.playlistIconSelected]}>
          <Ionicons 
            name={isSelected ? 'checkmark' : 'musical-notes'} 
            size={20} 
            color={isSelected ? '#fff' : '#666'} 
          />
        </View>
        
        <View style={styles.playlistInfo}>
          <Text style={styles.playlistName} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.playlistCount}>{trackCount} {trackCount === 1 ? 'track' : 'tracks'}</Text>
        </View>

        {isSelected && (
          <Ionicons name="checkmark-circle" size={24} color={Platform.OS === 'ios' ? '#007AFF' : '#4facfe'} />
        )}
      </TouchableOpacity>
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modal}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Add to Playlist</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={28} color="#666" />
            </TouchableOpacity>
          </View>

          {/* Track Info */}
          {track && (
            <View style={styles.trackInfo}>
              <Ionicons name="musical-note" size={20} color="#666" />
              <Text style={styles.trackName} numberOfLines={1}>
                {track.trackName || 'Unknown Track'}
              </Text>
            </View>
          )}

          {/* Create New Button */}
          <TouchableOpacity style={styles.createNewBtn} onPress={handleCreateNew}>
            <Ionicons name="add-circle" size={24} color={Platform.OS === 'ios' ? '#007AFF' : '#4facfe'} />
            <Text style={styles.createNewText}>Create New Playlist</Text>
          </TouchableOpacity>

          {/* Playlists List */}
          {playlists.length > 0 ? (
            <FlatList
              data={playlists}
              keyExtractor={(item) => item.id}
              renderItem={renderPlaylistItem}
              ItemSeparatorComponent={() => <View style={styles.separator} />}
              style={styles.list}
              contentContainerStyle={styles.listContent}
            />
          ) : (
            <View style={styles.emptyContainer}>
              <Ionicons name="musical-notes-outline" size={48} color="#ccc" />
              <Text style={styles.emptyText}>No playlists yet</Text>
              <Text style={styles.emptySubtext}>Create your first playlist above</Text>
            </View>
          )}

          {/* Done Button */}
          <TouchableOpacity style={styles.doneBtn} onPress={handleDone}>
            <Text style={styles.doneBtnText}>Done</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modal: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '80%',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.2,
        shadowRadius: 12,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  title: {
    fontSize: Platform.OS === 'ios' ? 20 : 19,
    fontWeight: '700',
    color: '#000',
  },
  closeBtn: {
    padding: 4,
  },
  trackInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#f9f9f9',
    gap: 10,
  },
  trackName: {
    flex: 1,
    fontSize: Platform.OS === 'ios' ? 15 : 14,
    color: '#666',
  },
  createNewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  createNewText: {
    fontSize: Platform.OS === 'ios' ? 16 : 15,
    fontWeight: '600',
    color: Platform.OS === 'ios' ? '#007AFF' : '#4facfe',
  },
  list: {
    maxHeight: 300,
  },
  listContent: {
    paddingVertical: 8,
  },
  playlistItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 12,
  },
  playlistIcon: {
    width: 48,
    height: 48,
    borderRadius: Platform.OS === 'ios' ? 12 : 24,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playlistIconSelected: {
    backgroundColor: Platform.OS === 'ios' ? '#007AFF' : '#4facfe',
  },
  playlistInfo: {
    flex: 1,
  },
  playlistName: {
    fontSize: Platform.OS === 'ios' ? 16 : 15,
    fontWeight: '600',
    color: '#000',
    marginBottom: 2,
  },
  playlistCount: {
    fontSize: Platform.OS === 'ios' ? 13 : 12,
    color: '#999',
  },
  separator: {
    height: 1,
    backgroundColor: '#f0f0f0',
    marginLeft: 80,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: Platform.OS === 'ios' ? 16 : 15,
    fontWeight: '600',
    color: '#999',
    marginTop: 12,
  },
  emptySubtext: {
    fontSize: Platform.OS === 'ios' ? 14 : 13,
    color: '#ccc',
    marginTop: 4,
  },
  doneBtn: {
    backgroundColor: Platform.OS === 'ios' ? '#007AFF' : '#4facfe',
    marginHorizontal: 20,
    marginVertical: 16,
    paddingVertical: 16,
    borderRadius: Platform.OS === 'ios' ? 12 : 28,
    alignItems: 'center',
    ...Platform.select({
      android: {
        elevation: 3,
      },
    }),
  },
  doneBtnText: {
    fontSize: Platform.OS === 'ios' ? 17 : 16,
    fontWeight: '600',
    color: '#fff',
  },
});

export default AddToPlaylistModal;
