import * as admin from 'firebase-admin';
import { getStorage, getDownloadURL } from'firebase-admin/storage';
import { v4 as uuidv4 } from 'uuid';
import sharp from 'sharp';

export interface UploadResult {
  imageURL: string;
  thumbnailURL: string;
  width: number;
  height: number;
  fileSize: number;
}

function getEmulatorDownloadUrl(bucketName: string, filePath: string): string {
  const encoded = encodeURIComponent(filePath);
  return `http://127.0.0.1:9199/v0/b/${bucketName}/o/${encoded}?alt=media`;
}

export async function getStorageDownloadURL(bucketName: string, filePath: string): Promise<string> {
  const fileRef = getStorage().bucket(bucketName).file(filePath);
  const downloadURL = await getDownloadURL(fileRef);
  return downloadURL;
}

export async function uploadPhotoToStorage(
  fileBuffer: Buffer,
  userId: string,
  originalName: string
): Promise<UploadResult> {
  try {
    // Generate unique filenames
    const fileId = uuidv4();
    const extension = originalName.split('.').pop()?.toLowerCase() || 'jpg';
    const fileName = `photos/${userId}/${fileId}.${extension}`;
    const thumbnailName = `photos/${userId}/${fileId}_thumb.${extension}`;

    // Process the main image
    const processedImage = await sharp(fileBuffer)
      .resize(1200, 1200, { 
        fit: 'inside',
        withoutEnlargement: true 
      })
      .jpeg({ quality: 85 })
      .toBuffer();

    // Get image metadata
    const metadata = await sharp(fileBuffer).metadata();
    const width = metadata.width || 0;
    const height = metadata.height || 0;

    // Create thumbnail
    const thumbnail = await sharp(fileBuffer)
      .resize(300, 300, { 
        fit: 'cover',
        position: 'center' 
      })
      .jpeg({ quality: 80 })
      .toBuffer();

    // Upload main image]
    const bucket = admin.storage().bucket();
    const imageFile = bucket.file(fileName);
    await imageFile.save(processedImage, {
      metadata: {
        contentType: 'image/jpeg',
        metadata: {
          uploadedBy: userId,
          uploadedAt: new Date().toISOString(),
          originalName
        }
      }
    });

    // Upload thumbnail
    const thumbnailFile = bucket.file(thumbnailName);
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

    
    // const imageURL = `https://storage.googleapis.com/${bucket.name}/${fileName}`;
    // const thumbnailURL = `https://storage.googleapis.com/${bucket.name}/${thumbnailName}`;

    // const imageURL = getEmulatorDownloadUrl(bucket.name, fileName);
    // const thumbnailURL = getEmulatorDownloadUrl(bucket.name, thumbnailName);

    const imageURL = (await getStorageDownloadURL(bucket.name, fileName)).toString();
    const thumbnailURL = (await getStorageDownloadURL(bucket.name, thumbnailName)).toString();

    return {
      imageURL,
      thumbnailURL,
      width,
      height,
      fileSize: processedImage.length
    };
  } catch (error) {
    console.error('Error uploading photo to storage:', error);
    throw new Error('Failed to upload photo');
  }
}

export async function deletePhotoFromStorage(imageURL: string, thumbnailURL: string): Promise<void> {
  try {
    // Extract file paths from URLs
    const bucket = admin.storage().bucket();
    //TODO: not correct
    const baseUrl = `https://storage.googleapis.com/${bucket.name}/`;
    
    if (imageURL.startsWith(baseUrl)) {
      const imagePath = imageURL.replace(baseUrl, '');
      await bucket.file(imagePath).delete();
    }
    
    if (thumbnailURL.startsWith(baseUrl)) {
      const thumbnailPath = thumbnailURL.replace(baseUrl, '');
      await bucket.file(thumbnailPath).delete();
    }
  } catch (error) {
    console.error('Error deleting photo from storage:', error);
    // Don't throw error as the database deletion is more important
  }
}