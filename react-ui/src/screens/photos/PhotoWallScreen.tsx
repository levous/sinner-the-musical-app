import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Image,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../store/AuthContext';
import { getAllPublicPhotos } from '../../services/api';
import { Photo } from '../../types';
import { PhotoWallNavigationProp } from '../../types/navigation';

const { width: screenWidth } = Dimensions.get('window');
const photoSize = (screenWidth - 60) / 2; // 2 columns with padding

interface PhotoWallScreenProps {
  navigation?: PhotoWallNavigationProp;
}

type Pagination = { currentPage: number; totalCount: number; hasNext: boolean; };

// Helper to merge arrays of Photo by unique id
const mergeUniqueById = (prev: Photo[], next: Photo[]) => {
  const map = new Map(prev.map(p => [p.id, p] as const));
  for (const n of next) map.set(n.id, n);
  return Array.from(map.values());
};

// Try to extract a Date from various possible shapes (ISO string, millis, Firestore Timestamp)
const getPhotoDate = (p: Photo): Date | null => {
  const anyP: any = p as any;
  const v = anyP.createdAt || anyP.created_at || anyP.timestamp || anyP.postedAt || anyP.posted_at;
  if (!v) return null;
  if (v instanceof Date) return v;
  if (typeof v === 'number') return new Date(v);
  if (typeof v === 'string') {
    const d = new Date(v);
    return isNaN(d.getTime()) ? null : d;
  }
  // Firestore Timestamp
  if (v && typeof v === 'object') {
    if (typeof v.seconds === 'number') return new Date(v.seconds * 1000);
    if (typeof v._seconds === 'number') return new Date(v._seconds * 1000);
    if (typeof v.toDate === 'function') return v.toDate();
  }
  return null;
};

const formatRelativeTime = (date: Date): string => {
  const now = Date.now();
  const diff = Math.max(0, now - date.getTime());
  const s = Math.floor(diff / 1000);
  const m = Math.floor(s / 60);
  const h = Math.floor(m / 60);
  const d = Math.floor(h / 24);
  const w = Math.floor(d / 7);
  const mo = Math.floor(d / 30);
  const y = Math.floor(d / 365);
  if (y > 0) return y === 1 ? '1y ago' : `${y}y ago`;
  if (mo > 0) return mo === 1 ? '1mo ago' : `${mo}mo ago`;
  if (w > 0) return w === 1 ? '1w ago' : `${w}w ago`;
  if (d > 0) return d === 1 ? '1d ago' : `${d}d ago`;
  if (h > 0) return h === 1 ? '1h ago' : `${h}h ago`;
  if (m > 0) return m === 1 ? '1m ago' : `${m}m ago`;
  return 'just now';
};

const PhotoWallScreen: React.FC<PhotoWallScreenProps> = ({ navigation: propNavigation }) => {
  const { user } = useAuth();
  const navigation = useNavigation<PhotoWallNavigationProp>() || propNavigation;
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [paginationData, setPaginationData] = useState<Pagination>({ currentPage: 1, totalCount: 0, hasNext: false });
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadPage = async (page: number) => {
    try {
      const response = await getAllPublicPhotos(page);
      const newItems = response.data.data as Photo[];
      const pagination = { 
        currentPage: page, 
        totalCount: response.data.pagination.total, 
        hasNext: response.data.pagination.hasNext 
      } as Pagination;
      setPhotos(prev => mergeUniqueById(prev, newItems));
      setPaginationData(pagination);
    } catch (err) {
      console.log('Failed photos:', err);
      setError('Failed to fetch photos');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    if (user?.uid) {
      loadPage(1);
    }
  }, [user?.uid]);

  const handleAddPhoto = () => {
    navigation?.navigate('PhotoUpload');
  };

  const handlePhotoPress = (photoId: string, photo: Photo) => {
    navigation?.navigate('PhotoDetail', { photoId, photo });
  };

  const handleEndReached = () => {
    if (loading || loadingMore) return;
    const nextPage = paginationData.currentPage + 1;
    const hasMore = paginationData.hasNext;
    if (!hasMore) return;
    setLoadingMore(true);
    loadPage(nextPage);
  };

  const onRefresh = async () => {
    try {
      setRefreshing(true);
      const response = await getAllPublicPhotos(1);
      const newItems = response.data.data as Photo[];
      const pagination = {
        currentPage: 1,
        totalCount: response.data.pagination.total,
        hasNext: response.data.pagination.hasNext,
      } as Pagination;
      setPhotos(newItems);
      setPaginationData(pagination);
    } catch (err) {
      console.log('Refresh failed:', err);
      setError('Failed to refresh photos');
    } finally {
      setRefreshing(false);
    }
  };

  const renderPhoto = ({ item }: { item: Photo }) => {
    const postedAt = getPhotoDate(item);
    const relative = postedAt ? formatRelativeTime(postedAt) : null;
    return (
      <TouchableOpacity
        style={styles.photoItem}
        onPress={() => handlePhotoPress(item.id, item)}
      >
        <Image source={{ uri: item.thumbnailURL }} style={styles.photoImage} />
        {item.caption ? (
          <Text style={styles.photoCaption} numberOfLines={2}>
            {item.caption}
          </Text>
        ) : null}
        {relative ? (
          <Text style={styles.photoMeta}>{relative}</Text>
        ) : null}
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#007BFF" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: 'red' }}>{error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{paginationData.totalCount} Photos</Text>
        <TouchableOpacity style={styles.addButton} onPress={handleAddPhoto}>
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </View>
      
      {photos.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No photos yet</Text>
          <Text style={styles.emptySubtext}>
            Tap the + button to upload your first photo
          </Text>
        </View>
      ) : (
        <View>
          <FlatList
            data={photos}
            renderItem={renderPhoto}
            keyExtractor={(item, index) => `${item.id || 'item'}-${index}`}
            numColumns={2}
            contentContainerStyle={styles.photoGrid}
            columnWrapperStyle={styles.photoRow}
            onEndReached={handleEndReached}
            onEndReachedThreshold={0.5}
            refreshing={refreshing}
            onRefresh={onRefresh}
            ListFooterComponent={loadingMore ? (
              <View style={{ height: 80, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator />
              </View>
            ) : <View style={{ height: 40 }} />}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333333',
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#007BFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonText: {
    fontSize: 24,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#666666',
    textAlign: 'center',
  },
  photoGrid: {
    padding: 20,
    paddingBottom: 140,
  },
  photoRow: {
    justifyContent: 'space-between',
  },
  photoItem: {
    width: photoSize,
    marginBottom: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
  },
  photoImage: {
    width: '100%',
    height: photoSize,
  },
  photoCaption: {
    padding: 4,
    fontSize: 14,
    color: '#333333',
    lineHeight: 18,
  },
  photoMeta: {
    paddingHorizontal: 4,
    paddingBottom: 10,
    fontSize: 12,
    color: '#888888',
  },
});

export default PhotoWallScreen;