import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { triggerHaptic } from '../utils/haptics';

const SearchHistory = ({ history, onSelectTerm, onRemoveTerm, onClearAll }) => {
  if (!history || history.length === 0) {
    return null;
  }

  const handleSelect = (term) => {
    triggerHaptic('light');
    onSelectTerm(term);
  };

  const handleRemove = (term) => {
    triggerHaptic('light');
    onRemoveTerm(term);
  };

  const handleClearAll = () => {
    triggerHaptic('warning');
    onClearAll();
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.historyItem}
      onPress={() => handleSelect(item.term)}
      activeOpacity={0.7}
    >
      <Ionicons 
        name="time-outline" 
        size={20} 
        color="#999" 
        style={styles.historyIcon} 
      />
      <Text style={styles.historyText} numberOfLines={1}>
        {item.term}
      </Text>
      <TouchableOpacity 
        onPress={() => handleRemove(item.term)}
        style={styles.removeBtn}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Ionicons name="close" size={18} color="#999" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Recent Searches</Text>
        <TouchableOpacity onPress={handleClearAll} style={styles.clearBtn}>
          <Text style={styles.clearText}>Clear All</Text>
        </TouchableOpacity>
      </View>
      
      <FlatList
        data={history}
        keyExtractor={(item, idx) => `${item.term}-${idx}`}
        renderItem={renderItem}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        scrollEnabled={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: Platform.OS === 'ios' ? 12 : 8,
    padding: 12,
    marginBottom: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        borderWidth: 1,
        borderColor: '#f0f0f0',
      },
      android: {
        elevation: 2,
      },
    }),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  headerTitle: {
    fontSize: Platform.OS === 'ios' ? 15 : 14,
    fontWeight: '600',
    color: '#333',
  },
  clearBtn: {
    padding: 4,
  },
  clearText: {
    fontSize: Platform.OS === 'ios' ? 14 : 13,
    color: Platform.OS === 'ios' ? '#007AFF' : '#4facfe',
    fontWeight: '500',
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 4,
  },
  historyIcon: {
    marginRight: 12,
  },
  historyText: {
    flex: 1,
    fontSize: Platform.OS === 'ios' ? 16 : 15,
    color: '#333',
  },
  removeBtn: {
    padding: 4,
  },
  separator: {
    height: 1,
    backgroundColor: '#f5f5f5',
    marginLeft: 36,
  },
});

export default SearchHistory;
