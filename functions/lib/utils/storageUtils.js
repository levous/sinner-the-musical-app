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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getStorageDownloadURL = getStorageDownloadURL;
exports.uploadPhotoToStorage = uploadPhotoToStorage;
exports.deletePhotoFromStorage = deletePhotoFromStorage;
const admin = __importStar(require("firebase-admin"));
const storage_1 = require("firebase-admin/storage");
const uuid_1 = require("uuid");
const sharp_1 = __importDefault(require("sharp"));
function getEmulatorDownloadUrl(bucketName, filePath) {
    const encoded = encodeURIComponent(filePath);
    return `http://127.0.0.1:9199/v0/b/${bucketName}/o/${encoded}?alt=media`;
}
async function getStorageDownloadURL(bucketName, filePath) {
    const fileRef = (0, storage_1.getStorage)().bucket(bucketName).file(filePath);
    const downloadURL = await (0, storage_1.getDownloadURL)(fileRef);
    return downloadURL;
}
async function uploadPhotoToStorage(fileBuffer, userId, originalName) {
    var _a;
    try {
        // Generate unique filenames
        const fileId = (0, uuid_1.v4)();
        const extension = ((_a = originalName.split('.').pop()) === null || _a === void 0 ? void 0 : _a.toLowerCase()) || 'jpg';
        const fileName = `photos/${userId}/${fileId}.${extension}`;
        const thumbnailName = `photos/${userId}/${fileId}_thumb.${extension}`;
        // Process the main image
        const processedImage = await (0, sharp_1.default)(fileBuffer)
            .resize(1200, 1200, {
            fit: 'inside',
            withoutEnlargement: true
        })
            .jpeg({ quality: 85 })
            .toBuffer();
        // Get image metadata
        const metadata = await (0, sharp_1.default)(fileBuffer).metadata();
        const width = metadata.width || 0;
        const height = metadata.height || 0;
        // Create thumbnail
        const thumbnail = await (0, sharp_1.default)(fileBuffer)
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
    }
    catch (error) {
        console.error('Error uploading photo to storage:', error);
        throw new Error('Failed to upload photo');
    }
}
async function deletePhotoFromStorage(imageURL, thumbnailURL) {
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
    }
    catch (error) {
        console.error('Error deleting photo from storage:', error);
        // Don't throw error as the database deletion is more important
    }
}
//# sourceMappingURL=storageUtils.js.map