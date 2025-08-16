import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Image,
  ScrollView,
  Dimensions,
} from 'react-native';
import { launchImageLibrary, launchCamera, MediaType } from 'react-native-image-picker';
import { useAuth } from '../../store/AuthContext';
import { usePhoto } from '../../store/PhotoContext';
import { ImageProcessor } from '../../utils/imageUtils';

const { width: screenWidth } = Dimensions.get('window');

const PhotoUploadScreen: React.FC = () => {
  const { } = useAuth();
  const { uploadPhoto } = usePhoto();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const handlePhotoSelection = () => {
    Alert.alert(
      'Select Photo',
      'Choose how you would like to select a photo',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Camera', onPress: () => openCamera() },
        { text: 'Photo Library', onPress: () => openPhotoLibrary() },
      ]
    );
  };

  const openCamera = () => {
    const options = {
      mediaType: 'photo' as MediaType,
      quality: 0.9 as any,
      maxWidth: 2000,
      maxHeight: 2000,
    };

    launchCamera(options, (response) => {
      if (response.assets && response.assets[0]) {
        const asset = response.assets[0];
        if (asset.uri) {
          setSelectedImage(asset.uri);
        }
      }
    });
  };

  const openPhotoLibrary = () => {
    const options = {
      mediaType: 'photo' as MediaType,
      quality: 0.9 as any,
      maxWidth: 2000,
      maxHeight: 2000,
    };

    launchImageLibrary(options, (response) => {
      if (response.assets && response.assets[0]) {
        const asset = response.assets[0];
        if (asset.uri) {
          setSelectedImage(asset.uri);
        }
      }
    });
  };

  const handleUpload = async () => {
    if (!selectedImage) {
      Alert.alert('Error', 'Please select a photo first');
      return;
    }

    if (!caption.trim()) {
      Alert.alert('Error', 'Please add a caption');
      return;
    }

    try {
      setIsUploading(true);

      // Process image for upload
      await ImageProcessor.processPhotoForUpload(selectedImage);
      
      // Upload photo using PhotoContext
      await uploadPhoto(selectedImage, caption.trim());

      Alert.alert('Success', 'Photo uploaded successfully!', [
        { text: 'OK', onPress: () => resetForm() }
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to upload photo');
    } finally {
      setIsUploading(false);
    }
  };

  const resetForm = () => {
    setSelectedImage(null);
    setCaption('');
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Upload Photo</Text>
      </View>

      <View style={styles.content}>
        {/* Photo Selection */}
        <View style={styles.photoSection}>
          {selectedImage ? (
            <View style={styles.imageContainer}>
              <Image source={{ uri: selectedImage }} style={styles.selectedImage} />
              <TouchableOpacity
                style={styles.changePhotoButton}
                onPress={handlePhotoSelection}
              >
                <Text style={styles.changePhotoText}>Change Photo</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.selectPhotoButton}
              onPress={handlePhotoSelection}
            >
              <Text style={styles.selectPhotoText}>+ Select Photo</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Caption Input */}
        <View style={styles.captionSection}>
          <Text style={styles.sectionTitle}>Caption</Text>
          <TextInput
            style={styles.captionInput}
            value={caption}
            onChangeText={setCaption}
            placeholder="Write a caption for your photo..."
            multiline
            maxLength={500}
            textAlignVertical="top"
          />
          <Text style={styles.charCount}>{caption.length}/500</Text>
        </View>

        {/* Upload Button */}
        <TouchableOpacity
          style={[
            styles.uploadButton,
            (!selectedImage || !caption.trim() || isUploading) && styles.disabledButton
          ]}
          onPress={handleUpload}
          disabled={!selectedImage || !caption.trim() || isUploading}
        >
          {isUploading ? (
            <View style={styles.uploadingContainer}>
              <ActivityIndicator size="small" color="#FFFFFF" />
              <Text style={styles.uploadingText}>Uploading...</Text>
            </View>
          ) : (
            <Text style={styles.uploadButtonText}>Upload Photo</Text>
          )}
        </TouchableOpacity>

        {/* Reset Button */}
        {(selectedImage || caption) && (
          <TouchableOpacity
            style={styles.resetButton}
            onPress={resetForm}
            disabled={isUploading}
          >
            <Text style={styles.resetButtonText}>Clear</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#007BFF',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  photoSection: {
    alignItems: 'center',
    marginBottom: 30,
  },
  selectPhotoButton: {
    width: screenWidth - 40,
    height: 200,
    borderWidth: 2,
    borderColor: '#DDDDDD',
    borderStyle: 'dashed',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FAFAFA',
  },
  selectPhotoText: {
    fontSize: 18,
    color: '#666666',
    fontWeight: '600',
  },
  imageContainer: {
    alignItems: 'center',
  },
  selectedImage: {
    width: screenWidth - 40,
    height: 300,
    borderRadius: 12,
    marginBottom: 15,
  },
  changePhotoButton: {
    backgroundColor: '#007BFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  changePhotoText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  captionSection: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 15,
  },
  captionInput: {
    borderWidth: 1,
    borderColor: '#DDDDDD',
    borderRadius: 12,
    padding: 15,
    fontSize: 16,
    backgroundColor: '#FAFAFA',
    height: 120,
  },
  charCount: {
    textAlign: 'right',
    color: '#666666',
    fontSize: 12,
    marginTop: 5,
  },
  uploadButton: {
    backgroundColor: '#007BFF',
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
    marginBottom: 15,
  },
  disabledButton: {
    backgroundColor: '#CCCCCC',
  },
  uploadButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  uploadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  uploadingText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 10,
  },
  resetButton: {
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: '#DDDDDD',
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
  },
  resetButtonText: {
    color: '#666666',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default PhotoUploadScreen;