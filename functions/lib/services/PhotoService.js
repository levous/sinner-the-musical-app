"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.PhotoService = void 0;
const admin = __importStar(require("firebase-admin"));
const firestore_1 = require("firebase-admin/firestore");
const crypto = __importStar(require("crypto"));
const types_1 = require("./types");
const StorageService_1 = require("./StorageService");
const UserService_1 = require("./UserService");
const firebaseUtils_1 = require("../utils/firebaseUtils");
class PhotoService {
    constructor() {
        this.storageService = new StorageService_1.StorageService();
        this.userService = new UserService_1.UserService();
    }
    async uploadPhotoBase64(user, input) {
        try {
            const { caption, imageData, fileName, mimeType } = input;
            if (!imageData) {
                throw new types_1.ValidationError('No image data provided');
            }
            // Convert base64 to buffer
            const base64Data = imageData.replace(/^data:image\/[a-z]+;base64,/, '');
            const imageBuffer = Buffer.from(base64Data, 'base64');
            // Upload to storage
            const uploadResult = await this.storageService.uploadImage({
                buffer: imageBuffer,
                userId: user.uid,
                filename: fileName || `photo_${Date.now()}.jpg`
            });
            // Get user profile for display name
            let userName = 'anonymous';
            try {
                const userProfile = await this.userService.getUserByUid(user.uid);
                userName = userProfile.displayName || 'anonymous';
            }
            catch (error) {
                console.warn('Could not fetch user profile for display name:', error);
            }
            // Save photo to database
            const uuid = crypto.randomUUID();
            const photoData = {
                id: uuid,
                userId: user.uid,
                userName: userName,
                imageURL: uploadResult.imageURL,
                thumbnailURL: uploadResult.thumbnailURL,
                caption: caption || '',
                status: 'active',
                contentFlags: [],
                createdAt: new Date(),
                updatedAt: new Date(),
                width: uploadResult.width,
                height: uploadResult.height,
                fileSize: uploadResult.fileSize
            };
            const firestore = admin.firestore();
            await firestore.collection('photos').doc(uuid).set(photoData);
            return {
                success: true,
                data: {
                    id: uuid,
                    imageURL: uploadResult.imageURL,
                    thumbnailURL: uploadResult.thumbnailURL,
                    width: uploadResult.width,
                    height: uploadResult.height,
                    fileSize: uploadResult.fileSize
                },
                message: 'Photo uploaded successfully'
            };
        }
        catch (error) {
            if (error instanceof types_1.ValidationError) {
                throw error;
            }
            console.error('Error uploading photo (base64):', error);
            throw new types_1.ServiceError('Failed to upload photo', 500);
        }
    }
    async uploadPhotoMultipart(user, input) {
        try {
            const { caption, file } = input;
            if (!file) {
                throw new types_1.ValidationError('No photo file provided');
            }
            // Upload to storage
            const uploadResult = await this.storageService.uploadImage({
                buffer: file.buffer,
                userId: user.uid,
                filename: file.originalname
            });
            // Get user profile for display name
            let userName = 'anonymous';
            try {
                const userProfile = await this.userService.getUserByUid(user.uid);
                userName = userProfile.displayName || 'anonymous';
            }
            catch (error) {
                console.warn('Could not fetch user profile for display name:', error);
            }
            // Save photo to database
            const photoData = {
                userId: user.uid,
                userName: userName,
                imageURL: uploadResult.imageURL,
                thumbnailURL: uploadResult.thumbnailURL,
                caption: caption || '',
                status: 'active',
                contentFlags: [],
                createdAt: admin.firestore.FieldValue.serverTimestamp(),
                updatedAt: admin.firestore.FieldValue.serverTimestamp(),
                width: uploadResult.width,
                height: uploadResult.height,
                fileSize: uploadResult.fileSize
            };
            const firestore = admin.firestore();
            const photoRef = await firestore.collection('photos').add(photoData);
            return {
                success: true,
                data: {
                    id: photoRef.id,
                    imageURL: uploadResult.imageURL,
                    thumbnailURL: uploadResult.thumbnailURL,
                    width: uploadResult.width,
                    height: uploadResult.height,
                    fileSize: uploadResult.fileSize
                },
                message: 'Photo uploaded successfully'
            };
        }
        catch (error) {
            if (error instanceof types_1.ValidationError) {
                throw error;
            }
            console.error('Error uploading photo (multipart):', error);
            throw new types_1.ServiceError('Failed to upload photo', 500);
        }
    }
    async createPhoto(user, input) {
        try {
            const { caption, imageURL, thumbnailURL, width, height, fileSize } = input;
            if (!imageURL) {
                throw new types_1.ValidationError('Image URL is required');
            }
            // Get user profile for display name
            let userName = 'anonymous';
            try {
                const userProfile = await this.userService.getUserByUid(user.uid);
                userName = userProfile.displayName || 'anonymous';
            }
            catch (error) {
                console.warn('Could not fetch user profile for display name:', error);
            }
            const photoData = {
                userId: user.uid,
                userName: userName,
                imageURL,
                thumbnailURL,
                caption,
                status: 'active',
                contentFlags: [],
                createdAt: admin.firestore.FieldValue.serverTimestamp(),
                updatedAt: admin.firestore.FieldValue.serverTimestamp(),
                width,
                height,
                fileSize
            };
            const firestore = admin.firestore();
            const photoRef = await firestore.collection('photos').add(photoData);
            return {
                success: true,
                data: { id: photoRef.id },
                message: 'Photo uploaded successfully'
            };
        }
        catch (error) {
            if (error instanceof types_1.ValidationError) {
                throw error;
            }
            console.error('Error creating photo:', error);
            throw new types_1.ServiceError('Failed to create photo', 500);
        }
    }
    async getUserPhotos(user, pagination) {
        try {
            const firestore = admin.firestore();
            const { page = 1, limit = 20 } = pagination;
            const pageNum = Math.max(1, page);
            const limitNum = Math.min(50, Math.max(1, limit));
            const offset = (pageNum - 1) * limitNum;
            const [snapshot, totalSnapshot] = await Promise.all([
                firestore.collection('photos')
                    .where('userId', '==', user.uid)
                    .where('status', '==', 'active')
                    .orderBy('createdAt', 'desc')
                    .offset(offset)
                    .limit(limitNum)
                    .get(),
                firestore.collection('photos')
                    .where('userId', '==', user.uid)
                    .where('status', '==', 'active')
                    .count()
                    .get()
            ]);
            const photos = snapshot.docs.map(doc => (Object.assign({}, (0, firebaseUtils_1.convertTimestamps)(doc.data()))));
            const total = totalSnapshot.data().count;
            const totalPages = Math.ceil(total / limitNum);
            return {
                success: true,
                data: photos,
                pagination: {
                    page: pageNum,
                    limit: limitNum,
                    total,
                    totalPages,
                    hasNext: pageNum < totalPages,
                    hasPrev: pageNum > 1
                }
            };
        }
        catch (error) {
            console.error('Error fetching user photos:', error);
            throw new types_1.ServiceError('Failed to fetch user photos', 500);
        }
    }
    async getPublicPhotos(user, pagination) {
        try {
            const firestore = admin.firestore();
            const { page = 1, limit = 20 } = pagination;
            const pageNum = Math.max(1, page);
            const limitNum = Math.min(50, Math.max(1, limit));
            const offset = (pageNum - 1) * limitNum;
            const [snapshot, totalSnapshot] = await Promise.all([
                firestore.collection('photos')
                    .where('status', '==', 'active')
                    .orderBy('createdAt', 'desc')
                    .offset(offset)
                    .limit(limitNum)
                    .get(),
                firestore.collection('photos')
                    .where('status', '==', 'active')
                    .count()
                    .get()
            ]);
            let photos = snapshot.docs.map(doc => (Object.assign({}, (0, firebaseUtils_1.convertTimestamps)(doc.data()))));
            // Filter out photos that have been reported by the current user
            if (user) {
                photos = photos.filter(photo => {
                    if (!photo.contentFlags || photo.contentFlags.length === 0) {
                        return true; // No reports, include the photo
                    }
                    // Check if any report is from the current user
                    const hasUserReport = photo.contentFlags.some(report => report.reporterUserId === user.uid);
                    return !hasUserReport; // Exclude if user has reported this photo
                });
            }
            const total = totalSnapshot.data().count;
            const totalPages = Math.ceil(total / limitNum);
            return {
                success: true,
                data: photos,
                pagination: {
                    page: pageNum,
                    limit: limitNum,
                    total,
                    totalPages,
                    hasNext: pageNum < totalPages,
                    hasPrev: pageNum > 1
                }
            };
        }
        catch (error) {
            console.error('Error fetching public photos:', error);
            throw new types_1.ServiceError('Failed to fetch public photos', 500);
        }
    }
    async getPhotoById(photoId, user) {
        try {
            const firestore = admin.firestore();
            const photoDoc = await firestore.collection('photos').doc(photoId).get();
            if (!photoDoc.exists) {
                throw new types_1.NotFoundError('Photo not found');
            }
            const photoData = Object.assign({}, (0, firebaseUtils_1.convertTimestamps)(photoDoc.data()));
            if (photoData.status !== 'active') {
                throw new types_1.NotFoundError('Photo not found');
            }
            return {
                success: true,
                data: photoData
            };
        }
        catch (error) {
            if (error instanceof types_1.NotFoundError) {
                throw error;
            }
            console.error('Error fetching photo:', error);
            throw new types_1.ServiceError('Failed to fetch photo', 500);
        }
    }
    async updatePhoto(photoId, user, updates) {
        try {
            const firestore = admin.firestore();
            const photoDoc = await firestore.collection('photos').doc(photoId).get();
            if (!photoDoc.exists) {
                throw new types_1.NotFoundError('Photo not found');
            }
            const photoData = photoDoc.data();
            // Check ownership
            if (photoData.userId !== user.uid) {
                throw new types_1.AuthorizationError('You can only update your own photos');
            }
            await firestore.collection('photos').doc(photoId).update({
                caption: updates.caption,
                updatedAt: admin.firestore.FieldValue.serverTimestamp()
            });
            return {
                success: true,
                message: 'Photo updated successfully'
            };
        }
        catch (error) {
            if (error instanceof types_1.NotFoundError || error instanceof types_1.AuthorizationError) {
                throw error;
            }
            console.error('Error updating photo:', error);
            throw new types_1.ServiceError('Failed to update photo', 500);
        }
    }
    async deletePhoto(photoId, user) {
        try {
            const firestore = admin.firestore();
            const photoDoc = await firestore.collection('photos').doc(photoId).get();
            if (!photoDoc.exists) {
                throw new types_1.NotFoundError('Photo not found');
            }
            const photoData = photoDoc.data();
            // Check ownership or admin role
            if (photoData.userId !== user.uid) {
                try {
                    const userProfile = await this.userService.getUserByUid(user.uid);
                    if (userProfile.role !== 'admin') {
                        throw new types_1.AuthorizationError('You can only delete your own photos');
                    }
                }
                catch (error) {
                    throw new types_1.AuthorizationError('You can only delete your own photos');
                }
            }
            // Soft delete
            await firestore.collection('photos').doc(photoId).update({
                status: 'deleted',
                updatedAt: admin.firestore.FieldValue.serverTimestamp()
            });
            // Clean up storage files (async, don't wait for completion)
            if (photoData.imageURL && photoData.thumbnailURL) {
                this.storageService.deleteFiles(photoData.imageURL, photoData.thumbnailURL).catch(err => {
                    console.error('Error cleaning up storage files:', err);
                });
            }
            return {
                success: true,
                message: 'Photo deleted successfully'
            };
        }
        catch (error) {
            if (error instanceof types_1.NotFoundError || error instanceof types_1.AuthorizationError) {
                throw error;
            }
            console.error('Error deleting photo:', error);
            throw new types_1.ServiceError('Failed to delete photo', 500);
        }
    }
    async reportPhoto(photoId, photoParentId, user, reason, notes) {
        try {
            const firestore = admin.firestore();
            const photoDocRef = firestore.collection('photos').doc(photoId);
            const uuid = crypto.randomUUID();
            const reportData = {
                id: uuid,
                reportedContentId: photoId,
                reportedContentParentId: null,
                contentType: 'photo',
                reportedAt: new Date(),
                reporterUserId: user.uid,
                reporterUserName: user.displayName || user.email || 'unknown',
                reason: reason,
                reviewStatus: 'pending',
                reviewedByUserId: null,
                reviewedAt: null,
                notes: notes
            };
            const reportRefData = {
                id: uuid,
                reporterUserId: user.uid
            };
            // Add to photo's content flag array
            await photoDocRef.update({
                contentFlags: firestore_1.FieldValue.arrayUnion(reportRefData)
            });
            // Create a separate document for the report
            await firestore.collection('contentReports').doc(uuid).set(reportData);
            return {
                success: true,
                message: 'Photo reported successfully'
            };
        }
        catch (error) {
            if (error instanceof types_1.NotFoundError || error instanceof types_1.AuthorizationError) {
                throw error;
            }
            console.error('Error reporting photo:', error);
            throw new types_1.ServiceError('Failed to report photo', 500);
        }
    }
}
exports.PhotoService = PhotoService;
//# sourceMappingURL=PhotoService.js.map