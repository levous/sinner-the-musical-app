import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  Alert,
  Dimensions,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { useAuth } from '../../store/AuthContext';
import { getPhotoDetails, updatePhotoCaption, deletePhoto } from '../../services/api';
import { Photo } from '../../types';
import ImageViewer from 'react-native-image-zoom-viewer';
import { Modal } from 'react-native';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

const LoadingView = () => (
  <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
    <ActivityIndicator size="large" color="#FFFFFF" />
  </View>
);

interface PhotoDetailScreenProps {
  navigation?: any;
  route?: {
    params?: {
      photoId?: string;
      photo?: Photo;
    };
  };
}

const PhotoDetailScreen: React.FC<PhotoDetailScreenProps> = ({ navigation, route }) => {

  const photoId = route?.params?.photoId;
  const photoParam = route?.params?.photo as Photo | null;

  const { user } = useAuth();
  const [photo, setPhoto] = useState<Photo | null>(photoParam);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [caption, setCaption] = useState('');
  const [isModalVisible, setIsModalVisible] = useState(false);
  
  useEffect(() => {
    const fetchPhotoDetails = async () => {
      if (!photoId) {
        console.log('No photoId provided');
        return;
      }
      try {
        console.log('Fetching details for photoId:', photoId);
        const response = await getPhotoDetails(photoId);
        console.log('  details:', response);
        setPhoto(response.data.data);
        setCaption(response.data.caption);
      } catch (err) {
        setError('Failed to fetch photo details');
      } finally {
        setLoading(false);
      }
    };

    fetchPhotoDetails();
  }, [photoId]);

  const isOwner = user?.uid === photo?.userId;

  const handleDelete = () => {
    Alert.alert(
      'Delete Photo',
      'Are you sure you want to delete this photo? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            if (!photoId) return;
            try {
              setIsDeleting(true);
              await deletePhoto(photoId);
              navigation.goBack();
            } catch (error: any) {
              Alert.alert('Error', error.message || 'Failed to delete photo');
            } finally {
              setIsDeleting(false);
            }
          },
        },
      ]
    );
  };

  const handleReport = () => {
    Alert.alert(
      'Report Photo',
      'Why are you reporting this photo?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Inappropriate Content', onPress: () => submitReport('inappropriate') },
        { text: 'Spam', onPress: () => submitReport('spam') },
        { text: 'Other', onPress: () => submitReport('other') },
      ]
    );
  };

  const submitReport = (_reason: string) => {
    // TODO: Implement photo reporting
    Alert.alert('Thank you', 'Your report has been submitted for review.');
  };

  const handleUpdateCaption = async () => {
    if (!photoId) return;
    try {
      await updatePhotoCaption(photoId, caption);
      setIsEditing(false);
      setPhoto({ ...photo, caption });
    } catch (error) {
      Alert.alert('Error', 'Failed to update caption');
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#FFFFFF" />
      </View>
    );
  }

  if (error || !photo) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: 'red' }}>{error || 'Photo not found'}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation?.goBack?.()}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <View style={styles.headerActions}>
          {!isOwner && (
            <TouchableOpacity style={styles.reportButton} onPress={handleReport}>
              <Text style={styles.reportButtonText}>Report</Text>
            </TouchableOpacity>
          )}
          {isOwner && (
            <TouchableOpacity
              style={[styles.deleteButton, isDeleting && styles.disabledButton]}
              onPress={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.deleteButtonText}>Delete</Text>
              )}
            </TouchableOpacity>
          )}
        </View>
      </View>

      <Modal visible={isModalVisible} transparent={true} onRequestClose={() => setIsModalVisible(false) }>
        <ImageViewer
          imageUrls={[{ url: photo.imageURL }]}
          enableSwipeDown={true}
          onSwipeDown={() => setIsModalVisible(false)}
          loadingRender={() => (LoadingView())}
        />
        
        <TouchableOpacity
          style={{ position: 'absolute', top: 40, left: 20, padding: 10, backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 5 }}
          onPress={() => setIsModalVisible(false)}
        >
          <Text style={{ color: '#fff', fontSize: 16 }}>Close</Text>
        </TouchableOpacity>
      </Modal>
      <TouchableOpacity onPress={() => { setIsModalVisible(true); }}>
        <View style={styles.imageContainer}>
          
            <Image
              source={{ uri: photo.imageURL }}
              style={styles.photo}
              resizeMode="contain"
            />
        
        </View>
      </TouchableOpacity>

      <View style={styles.infoContainer}>
        {isEditing ? (
          <View>
            <TextInput
              style={styles.captionInput}
              value={caption}
              onChangeText={setCaption}
              autoFocus
            />
            <TouchableOpacity style={styles.saveButton} onPress={handleUpdateCaption}>
              <Text style={styles.saveButtonText}>Save</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity onLongPress={() => isOwner && setIsEditing(true)}>
            <Text style={styles.caption}>{photo.caption}</Text>
          </TouchableOpacity>
        )}
        <View style={styles.metadata}>
          <Text style={styles.userName}>
            {photo.userName || 'Unknown User'}
          </Text>
          <Text style={styles.date}>
            {photo.createdAt && new Date(photo.createdAt).toLocaleDateString()}
          </Text>
          <Text style={styles.dimensions}>
            {photo.width} × {photo.height}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 15,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
  },
  backButton: {
    padding: 5,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 10,
  },
  reportButton: {
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  reportButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  deleteButton: {
    backgroundColor: '#DC3545',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  disabledButton: {
    backgroundColor: '#999999',
  },
  deleteButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  imageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: screenHeight - 200,
  },
  photo: {
    width: screenWidth,
    height: screenHeight - 200,
  },
  infoContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    padding: 20,
  },
  caption: {
    color: '#FFFFFF',
    fontSize: 16,
    lineHeight: 22,
    marginBottom: 15,
  },
  captionInput: {
    color: '#FFFFFF',
    fontSize: 16,
    lineHeight: 22,
    marginBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#FFFFFF',
  },
  saveButton: {
    backgroundColor: '#007BFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    alignSelf: 'flex-end',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  metadata: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  userName: {
    color: '#ff98dbff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  date: {
    color: '#CCCCCC',
    fontSize: 14,
  },
  dimensions: {
    color: '#CCCCCC',
    fontSize: 14,
  },
});

export default PhotoDetailScreen;