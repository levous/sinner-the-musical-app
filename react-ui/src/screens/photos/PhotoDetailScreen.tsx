import React, { useState } from 'react';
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
} from 'react-native';
import { useAuth } from '../../store/AuthContext';
import { usePhoto } from '../../store/PhotoContext';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

interface PhotoDetailScreenProps {
  navigation?: any;
  route?: {
    params?: {
      photoId?: string;
      photo?: any;
    };
  };
}

const PhotoDetailScreen: React.FC<PhotoDetailScreenProps> = ({ navigation, route }) => {
  const { user } = useAuth();
  const { deletePhoto } = usePhoto();
  const [isDeleting, setIsDeleting] = useState(false);
  
  // In a real app, this would come from route params or be fetched by ID
  const photo = route?.params?.photo || {
    id: 'sample-photo',
    userId: user?.uid,
    imageURL: 'https://via.placeholder.com/800x600',
    caption: 'Sample photo caption',
    createdAt: new Date(),
    width: 800,
    height: 600,
  };

  const isOwner = user?.uid === photo.userId;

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
            try {
              setIsDeleting(true);
              await deletePhoto(photo.id);
              // Navigate back after deletion
              // navigation.goBack();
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

      <ScrollView
        style={styles.scrollView}
        maximumZoomScale={3}
        minimumZoomScale={1}
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: photo.imageURL }}
            style={styles.photo}
            resizeMode="contain"
          />
        </View>
      </ScrollView>

      <View style={styles.infoContainer}>
        <Text style={styles.caption}>{photo.caption}</Text>
        <View style={styles.metadata}>
          <Text style={styles.date}>
            {photo.createdAt instanceof Date 
              ? photo.createdAt.toLocaleDateString()
              : new Date(photo.createdAt).toLocaleDateString()
            }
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
  metadata: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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