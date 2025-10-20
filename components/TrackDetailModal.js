import React from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  Platform,
  Linking,
  Share,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { triggerHaptic } from '../utils/haptics';

const TrackDetailModal = ({ visible, track, onClose, onAddToPlaylist }) => {
  if (!track) return null;

  const {
    trackName,
    artistName,
    collectionName,
    artworkUrl100,
    releaseDate,
    primaryGenreName,
    trackPrice,
    currency,
    trackTimeMillis,
    country,
    trackViewUrl,
    collectionViewUrl,
  } = track;

  // Convert artwork to higher resolution
  const artworkUrl = artworkUrl100 ? artworkUrl100.replace('100x100', '600x600') : null;
  
  // Format duration
  const formatDuration = (millis) => {
    if (!millis) return 'N/A';
    const minutes = Math.floor(millis / 60000);
    const seconds = ((millis % 60000) / 1000).toFixed(0);
    return `${minutes}:${seconds.padStart(2, '0')}`;
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  // Format price
  const formatPrice = (price, curr) => {
    if (price === undefined || price === null) return 'N/A';
    if (price === 0) return 'Free';
    return `${curr || '$'}${price.toFixed(2)}`;
  };

  const openLink = (url) => {
    if (url) {
      Linking.openURL(url);
    }
  };

  const handleShare = async () => {
    triggerHaptic('light');
    
    try {
      const message = `🎵 ${trackName || 'Unknown Track'}
🎤 Artist: ${artistName || 'Unknown Artist'}
💿 Album: ${collectionName || 'N/A'}
🎼 Genre: ${primaryGenreName || 'N/A'}
${trackViewUrl ? `\n🔗 Listen on iTunes: ${trackViewUrl}` : ''}`;

      const result = await Share.share({
        message: message,
        title: `Share: ${trackName}`,
      });

      if (result.action === Share.sharedAction) {
        triggerHaptic('success');
        if (result.activityType) {
          // Shared with activity type
          console.log('Shared via:', result.activityType);
        }
      } else if (result.action === Share.dismissedAction) {
        // Dismissed
        console.log('Share dismissed');
      }
    } catch (error) {
      triggerHaptic('error');
      Alert.alert('Error', 'Unable to share this track');
      console.error('Share error:', error);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Ionicons name="close" size={28} color={Platform.OS === 'ios' ? '#007AFF' : '#4facfe'} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Track Details</Text>
          <View style={{ width: 28 }} />
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          {/* Artwork */}
          {artworkUrl ? (
            <Image source={{ uri: artworkUrl }} style={styles.artwork} />
          ) : (
            <View style={styles.artworkPlaceholder}>
              <Ionicons name="musical-notes" size={80} color="#ccc" />
            </View>
          )}

          {/* Track Info */}
          <View style={styles.infoSection}>
            <Text style={styles.trackName}>{trackName || 'Unknown Track'}</Text>
            <Text style={styles.artistName}>{artistName || 'Unknown Artist'}</Text>
            {collectionName ? <Text style={styles.albumName}>{collectionName}</Text> : null}
          </View>

          {/* Details */}
          <View style={styles.detailsSection}>
            <DetailRow icon="musical-note" label="Genre" value={primaryGenreName || 'N/A'} />
            <DetailRow icon="time" label="Duration" value={formatDuration(trackTimeMillis)} />
            <DetailRow icon="calendar" label="Release Date" value={formatDate(releaseDate)} />
            <DetailRow icon="pricetag" label="Price" value={formatPrice(trackPrice, currency)} />
            <DetailRow icon="globe" label="Country" value={country || 'N/A'} />
          </View>

          {/* Action Buttons */}
          <View style={styles.actionsSection}>
            {/* Share Button - Primary */}
            <TouchableOpacity 
              style={styles.actionBtn} 
              onPress={handleShare}
            >
              <Ionicons name="share-social" size={24} color="#fff" />
              <Text style={styles.actionBtnText}>Share Track</Text>
            </TouchableOpacity>

            {onAddToPlaylist ? (
              <TouchableOpacity 
                style={styles.actionBtn} 
                onPress={() => {
                  onClose();
                  onAddToPlaylist(track);
                }}
              >
                <Ionicons name="add-circle" size={24} color="#fff" />
                <Text style={styles.actionBtnText}>Add to Playlist</Text>
              </TouchableOpacity>
            ) : null}

            {trackViewUrl ? (
              <TouchableOpacity 
                style={[styles.actionBtn, styles.actionBtnSecondary]} 
                onPress={() => openLink(trackViewUrl)}
              >
                <Ionicons name="play-circle" size={24} color={Platform.OS === 'ios' ? '#007AFF' : '#4facfe'} />
                <Text style={[styles.actionBtnText, styles.actionBtnTextSecondary]}>View on iTunes</Text>
              </TouchableOpacity>
            ) : null}
            
            {collectionViewUrl ? (
              <TouchableOpacity 
                style={[styles.actionBtn, styles.actionBtnSecondary]} 
                onPress={() => openLink(collectionViewUrl)}
              >
                <Ionicons name="albums" size={24} color={Platform.OS === 'ios' ? '#007AFF' : '#4facfe'} />
                <Text style={[styles.actionBtnText, styles.actionBtnTextSecondary]}>View Album</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
};

const DetailRow = ({ icon, label, value }) => (
  <View style={styles.detailRow}>
    <View style={styles.detailLabel}>
      <Ionicons name={icon} size={20} color="#666" />
      <Text style={styles.detailLabelText}>{label}</Text>
    </View>
    <Text style={styles.detailValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Platform.OS === 'ios' ? '#f2f2f7' : '#fafafa',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 16,
    paddingHorizontal: 20,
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
  closeBtn: {
    padding: 8,
  },
  headerTitle: {
    fontSize: Platform.OS === 'ios' ? 17 : 18,
    fontWeight: Platform.OS === 'ios' ? '600' : '700',
    color: '#000',
  },
  content: {
    padding: 20,
    alignItems: 'center',
  },
  artwork: {
    width: 280,
    height: 280,
    borderRadius: Platform.OS === 'ios' ? 20 : 16,
    marginBottom: 24,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  artworkPlaceholder: {
    width: 280,
    height: 280,
    borderRadius: Platform.OS === 'ios' ? 20 : 16,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  infoSection: {
    alignItems: 'center',
    marginBottom: 32,
    width: '100%',
  },
  trackName: {
    fontSize: Platform.OS === 'ios' ? 24 : 22,
    fontWeight: '700',
    color: '#000',
    textAlign: 'center',
    marginBottom: 8,
    letterSpacing: Platform.OS === 'ios' ? -0.5 : 0,
  },
  artistName: {
    fontSize: Platform.OS === 'ios' ? 18 : 17,
    fontWeight: '500',
    color: '#666',
    textAlign: 'center',
    marginBottom: 4,
  },
  albumName: {
    fontSize: Platform.OS === 'ios' ? 15 : 14,
    color: '#999',
    textAlign: 'center',
  },
  detailsSection: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: Platform.OS === 'ios' ? 16 : 12,
    padding: 16,
    marginBottom: 24,
    ...Platform.select({
      ios: {
        borderWidth: 1,
        borderColor: '#e5e5ea',
      },
      android: {
        elevation: 2,
      },
    }),
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  detailLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  detailLabelText: {
    fontSize: Platform.OS === 'ios' ? 16 : 15,
    fontWeight: '500',
    color: '#666',
  },
  detailValue: {
    fontSize: Platform.OS === 'ios' ? 16 : 15,
    fontWeight: '600',
    color: '#000',
    maxWidth: '50%',
    textAlign: 'right',
  },
  actionsSection: {
    width: '100%',
    gap: 12,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Platform.OS === 'ios' ? '#007AFF' : '#4facfe',
    paddingVertical: 16,
    borderRadius: Platform.OS === 'ios' ? 12 : 28,
    gap: 10,
    ...Platform.select({
      android: {
        elevation: 3,
      },
    }),
  },
  actionBtnSecondary: {
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: Platform.OS === 'ios' ? '#007AFF' : '#4facfe',
  },
  actionBtnText: {
    fontSize: Platform.OS === 'ios' ? 17 : 16,
    fontWeight: '600',
    color: '#fff',
  },
  actionBtnTextSecondary: {
    color: Platform.OS === 'ios' ? '#007AFF' : '#4facfe',
  },
});

export default TrackDetailModal;
