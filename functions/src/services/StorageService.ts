import * as admin from 'firebase-admin';
import { getStorage, getDownloadURL } from 'firebase-admin/storage';
import { v4 as uuidv4 } from 'uuid';
import sharp from 'sharp';
import { 
  IStorageService, 
  UploadImageInput, 
  UploadImageResult, 
  ServiceError 
} from './types';

export class StorageService implements IStorageService {
  
  async uploadImage(input: UploadImageInput): Promise<UploadImageResult> {
    try {
      const { buffer, userId, filename } = input;
      
      // Generate unique filenames
      const fileId = uuidv4();
      const extension = filename.split('.').pop()?.toLowerCase() || 'jpg';
      const fileName = `photos/${userId}/${fileId}.${extension}`;
      const thumbnailName = `photos/${userId}/${fileId}_thumb.${extension}`;

      // Process the main image
      const processedImage = await sharp(buffer)
        .resize(1200, 1200, { 
          fit: 'inside',
          withoutEnlargement: true 
        })
        .jpeg({ quality: 85 })
        .toBuffer();

      // Get image metadata
      const metadata = await sharp(buffer).metadata();
      const width = metadata.width || 0;
      const height = metadata.height || 0;

      // Create thumbnail
      const thumbnail = await this.createThumbnail(buffer);

      // Upload files to storage
      const bucket = admin.storage().bucket();
      const imageFile = bucket.file(fileName);
      const thumbnailFile = bucket.file(thumbnailName);

      // Upload main image
      await imageFile.save(processedImage, {
        metadata: {
          contentType: 'image/jpeg',
          metadata: {
            uploadedBy: userId,
            uploadedAt: new Date().toISOString(),
            originalName: filename
          }
        }
      });

      // Upload thumbnail
      await thumbnailFile.save(thumbnail, {
        metadata: {
          contentType: 'image/jpeg',
          metadata: {
            uploadedBy: userId,
            uploadedAt: new Date().toISOString(),
            type: 'thumbnail'
          }
        }
      });

      // Make files publicly accessible
      await imageFile.makePublic();
      await thumbnailFile.makePublic();

      // Get public URLs
      const imageURL = await this.getPublicUrl(bucket.name, fileName);
      const thumbnailURL = await this.getPublicUrl(bucket.name, thumbnailName);

      return {
        imageURL,
        thumbnailURL,
        width,
        height,
        fileSize: processedImage.length
      };
    } catch (error) {
      console.error('Error uploading image:', error);
      throw new ServiceError('Failed to upload image', 500);
    }
  }

  async createThumbnail(buffer: Buffer): Promise<Buffer> {
    try {
      return await sharp(buffer)
        .resize(300, 300, { 
          fit: 'cover',
          position: 'center' 
        })
        .jpeg({ quality: 80 })
        .toBuffer();
    } catch (error) {
      console.error('Error creating thumbnail:', error);
      throw new ServiceError('Failed to create thumbnail', 500);
    }
  }

  async getPublicUrl(bucketName: string, filePath: string): Promise<string> {
    try {
      const fileRef = getStorage().bucket(bucketName).file(filePath);
      const downloadURL = await getDownloadURL(fileRef);
      return downloadURL;
    } catch (error) {
      console.error('Error getting public URL:', error);
      throw new ServiceError('Failed to get public URL', 500);
    }
  }

  async deleteFiles(imageURL: string, thumbnailURL: string): Promise<void> {
    try {
      const bucket = admin.storage().bucket();
      const baseUrl = `https://storage.googleapis.com/${bucket.name}/`;
      
      // Extract and delete image file
      if (imageURL.startsWith(baseUrl)) {
        const imagePath = imageURL.replace(baseUrl, '');
        try {
          await bucket.file(imagePath).delete();
        } catch (error) {
          console.warn('Could not delete image file:', imagePath, error);
        }
      }
      
      // Extract and delete thumbnail file
      if (thumbnailURL.startsWith(baseUrl)) {
        const thumbnailPath = thumbnailURL.replace(baseUrl, '');
        try {
          await bucket.file(thumbnailPath).delete();
        } catch (error) {
          console.warn('Could not delete thumbnail file:', thumbnailPath, error);
        }
      }
    } catch (error) {
      console.error('Error deleting files from storage:', error);
      // Don't throw error as the database deletion is more important
    }
  }
}