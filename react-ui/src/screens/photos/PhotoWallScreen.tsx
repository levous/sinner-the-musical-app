import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Image,
  Dimensions,
} from 'react-native';
import { useAuth } from '../../store/AuthContext';
import { usePhoto } from '../../store/PhotoContext';

const { width: screenWidth } = Dimensions.get('window');
const photoSize = (screenWidth - 60) / 2; // 2 columns with padding

interface PhotoWallScreenProps {
  navigation?: any; // Will be properly typed when stack navigation is implemented
}

const PhotoWallScreen: React.FC<PhotoWallScreenProps> = ({ navigation }) => {
  const { user } = useAuth();
  const { userPhotos, loadUserPhotos } = usePhoto();

  useEffect(() => {
    if (user?.uid) {
      loadUserPhotos(user.uid);
    }
  }, [user?.uid, loadUserPhotos]);

  const handleAddPhoto = () => {
    navigation?.navigate?.('PhotoUpload');
  };

  const handlePhotoPress = (photoId: string, photo: any) => {
    navigation?.navigate?.('PhotoDetail', { photoId, photo });
  };

  const renderPhoto = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.photoItem}
      onPress={() => handlePhotoPress(item.id, item)}
    >
      <Image source={{ uri: item.thumbnailURL }} style={styles.photoImage} />
      {item.caption && (
        <Text style={styles.photoCaption} numberOfLines={2}>
          {item.caption}
        </Text>
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Photos</Text>
        <TouchableOpacity style={styles.addButton} onPress={handleAddPhoto}>
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </View>
      
      {userPhotos.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No photos yet</Text>
          <Text style={styles.emptySubtext}>
            Tap the + button to upload your first photo
          </Text>
        </View>
      ) : (
        <FlatList
          data={userPhotos}
          renderItem={renderPhoto}
          keyExtractor={(item) => item.id}
          numColumns={2}
          contentContainerStyle={styles.photoGrid}
          columnWrapperStyle={styles.photoRow}
        />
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
    padding: 12,
    fontSize: 14,
    color: '#333333',
    lineHeight: 18,
  },
});

export default PhotoWallScreen;