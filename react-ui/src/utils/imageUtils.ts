import ImageResizer from 'react-native-image-resizer';

export interface ImageProcessingOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  format?: 'JPEG' | 'PNG';
}

export interface ProcessedImage {
  uri: string;
  width: number;
  height: number;
  size: number;
}

export class ImageProcessor {
  static async compressImage(
    imageUri: string, 
    options: ImageProcessingOptions = {}
  ): Promise<ProcessedImage> {
    const {
      maxWidth = 1000,
      maxHeight = 1000,
      quality = 80,
      format = 'JPEG'
    } = options;

    try {
      const resizedImage = await ImageResizer.createResizedImage(
        imageUri,
        maxWidth,
        maxHeight,
        format,
        quality
      );

      return {
        uri: resizedImage.uri,
        width: resizedImage.width,
        height: resizedImage.height,
        size: resizedImage.size || 0,
      };
    } catch (error) {
      throw new Error(`Failed to compress image: ${error}`);
    }
  }

  static async createThumbnail(
    imageUri: string,
    size: number = 200
  ): Promise<ProcessedImage> {
    return this.compressImage(imageUri, {
      maxWidth: size,
      maxHeight: size,
      quality: 70,
      format: 'JPEG'
    });
  }

  static async processPhotoForUpload(imageUri: string): Promise<{
    main: ProcessedImage;
    thumbnail: ProcessedImage;
  }> {
    try {
      const [main, thumbnail] = await Promise.all([
        this.compressImage(imageUri, {
          maxWidth: 1200,
          maxHeight: 1200,
          quality: 85,
        }),
        this.createThumbnail(imageUri, 300)
      ]);

      return { main, thumbnail };
    } catch (error) {
      throw new Error(`Failed to process photo for upload: ${error}`);
    }
  }

  static getImageDimensions(_uri: string): Promise<{ width: number; height: number }> {
    return new Promise((resolve) => {
      // This would typically use a library like react-native-image-size
      // For now, we'll return default dimensions
      resolve({ width: 800, height: 600 });
    });
  }

  static validateImageFile(uri: string): boolean {
    // Basic validation - in a real app, you'd check file size and type
    return uri.length > 0;
  }

  static generateImagePath(userId: string, type: 'profile' | 'photo'): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2);
    return `${type}s/${userId}/${timestamp}_${random}.jpg`;
  }
}