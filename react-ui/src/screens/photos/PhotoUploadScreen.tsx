import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Image,
  ScrollView,
  Dimensions,
} from 'react-native';
import { launchImageLibrary, launchCamera, MediaType, Asset } from 'react-native-image-picker';
import { useAuth } from '../../store/AuthContext';
import { uploadPhotoBase64 } from '../../services/api';
import { useTheme } from '../../theme/ThemeProvider';
import { ImageProcessor } from '../../utils/imageUtils';

const { width: screenWidth } = Dimensions.get('window');

const PhotoUploadScreen: React.FC = () => {
  const { } = useAuth();
  const theme = useTheme();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedImageData, setSelectedImageData] = useState<Asset | null>(null);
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
      includeBase64: true,
    };

    launchCamera(options, (response) => {
      if (response.assets && response.assets[0]) {
        const asset = response.assets[0];
        if (asset.uri) {
          setSelectedImage(asset.uri);
          setSelectedImageData(asset);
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
      includeBase64: true,
    };

    launchImageLibrary(options, (response) => {
      if (response.assets && response.assets[0]) {
        const asset = response.assets[0];
        if (asset.uri) {
          setSelectedImage(asset.uri);
          setSelectedImageData(asset);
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
      
      const fileName = selectedImageData?.fileName || `photo_${Date.now()}.jpg`;
      const mimeType = selectedImageData?.type || 'image/jpeg';
      
      // Use base64 upload method to avoid FormData issues
      if (selectedImageData?.base64) {
        console.log('Using base64 upload method');
        await uploadPhotoBase64(
          selectedImageData.base64,
          caption.trim(),
          fileName,
          mimeType
        );
      } else {
        console.log('No base64 data available, cannot upload');
        throw new Error('Image data not available. Please try selecting the photo again.');
      }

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
    setSelectedImageData(null);
    setCaption('');
  };

  return (
    <ScrollView style={theme.components.container}>
      <View style={theme.components.header}>
        <Text style={theme.components.title}>Upload Photo</Text>
      </View>

      <View style={theme.components.content}>
        {/* Photo Selection */}
        <View style={{ alignItems: 'center', marginBottom: theme.spacing.xxl }}>
          {selectedImage ? (
            <View style={{ alignItems: 'center' }}>
              <Image 
                source={{ uri: selectedImage }} 
                style={{
                  width: screenWidth - 40,
                  height: 300,
                  borderRadius: theme.borderRadius.lg,
                  marginBottom: theme.spacing.lg,
                }} 
              />
              <TouchableOpacity
                style={[
                  theme.components.button,
                  {
                    paddingHorizontal: theme.spacing.xl,
                    paddingVertical: theme.spacing.md,
                    borderRadius: theme.borderRadius.xl,
                  }
                ]}
                onPress={handlePhotoSelection}
              >
                <Text style={[theme.components.buttonText, { fontSize: 14 }]}>Change Photo</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={{
                width: screenWidth - 40,
                height: 200,
                borderWidth: 2,
                borderColor: theme.colors.border,
                borderStyle: 'dashed',
                borderRadius: theme.borderRadius.lg,
                justifyContent: 'center',
                alignItems: 'center',
                backgroundColor: theme.colors.surface,
              }}
              onPress={handlePhotoSelection}
            >
              <Text style={[theme.typography.h3, { color: theme.colors.placeholder }]}>+ Select Photo</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Caption Input */}
        <View style={{ marginBottom: theme.spacing.xxl }}>
          <Text style={[theme.typography.h3, { marginBottom: theme.spacing.lg }]}>Caption</Text>
          <TextInput
            style={[
              theme.components.input,
              {
                height: 120,
                borderRadius: theme.borderRadius.lg,
                textAlignVertical: 'top',
                marginBottom: 0,
              }
            ]}
            value={caption}
            onChangeText={setCaption}
            placeholder="Write a caption for your photo..."
            multiline
            maxLength={500}
            placeholderTextColor={theme.colors.placeholder}
          />
          <Text style={[theme.typography.caption, { textAlign: 'right', marginTop: theme.spacing.xs }]}>
            {caption.length}/500
          </Text>
        </View>

        {/* Upload Button */}
        <TouchableOpacity
          style={[
            theme.components.button,
            {
              borderRadius: theme.borderRadius.lg,
              padding: 18,
            },
            (!selectedImage || !caption.trim() || isUploading) && theme.components.buttonDisabled
          ]}
          onPress={handleUpload}
          disabled={!selectedImage || !caption.trim() || isUploading}
        >
          {isUploading ? (
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <ActivityIndicator size="small" color={theme.colors.white} />
              <Text style={[theme.components.buttonText, { marginLeft: theme.spacing.md }]}>Uploading...</Text>
            </View>
          ) : (
            <Text style={[theme.components.buttonText, { fontSize: 18 }]}>Upload Photo</Text>
          )}
        </TouchableOpacity>

        {/* Reset Button */}
        {(selectedImage || caption) && (
          <TouchableOpacity
            style={[
              theme.components.button,
              {
                backgroundColor: theme.colors.gray100,
                borderWidth: 1,
                borderColor: theme.colors.border,
                borderRadius: theme.borderRadius.lg,
              }
            ]}
            onPress={resetForm}
            disabled={isUploading}
          >
            <Text style={[theme.components.buttonText, { color: theme.colors.placeholder }]}>Clear</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
};


export default PhotoUploadScreen;