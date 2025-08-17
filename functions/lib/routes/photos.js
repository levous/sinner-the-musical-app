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
exports.photosRouter = void 0;
const express_1 = require("express");
console.log('Loading photos.ts');
const admin = __importStar(require("firebase-admin"));
const auth_1 = require("../middleware/auth");
const validation_1 = require("../utils/validation");
const errorHandler_1 = require("../utils/errorHandler");
const rateLimit_1 = require("../middleware/rateLimit");
const users_1 = require("./users");
const firebaseUtils_1 = require("../utils/firebaseUtils");
const upload_1 = require("../middleware/upload");
const storageUtils_1 = require("../utils/storageUtils");
const crypto = __importStar(require("crypto"));
const router = (0, express_1.Router)();
exports.photosRouter = router;
// Upload photo with base64 (React Native compatible)
router.post('/upload-base64', 
//uploadRateLimit,
auth_1.authenticateUser, 
//validateRequest(photoUploadSchema),
(0, errorHandler_1.handleAsync)(async (req, res) => {
    const firestore = admin.firestore();
    const { caption, imageData, fileName, mimeType } = req.body;
    console.log('Base64 upload request received:', {
        hasImageData: !!imageData,
        caption: caption,
        fileName: fileName,
        mimeType: mimeType
    });
    if (!imageData) {
        res.status(400).json({
            success: false,
            error: 'No image data provided'
        });
        return;
    }
    try {
        // Convert base64 to buffer
        const base64Data = imageData.replace(/^data:image\/[a-z]+;base64,/, '');
        const imageBuffer = Buffer.from(base64Data, 'base64');
        console.log('Image buffer size:', imageBuffer.length);
        // Upload file to Firebase Storage and process
        const uploadResult = await (0, storageUtils_1.uploadPhotoToStorage)(imageBuffer, req.user.uid, fileName || `photo_${Date.now()}.jpg`);
        console.log('Upload result:', uploadResult);
        // Get user profile for display name
        let userName = 'anonymous';
        const userData = new users_1.UserData(req.user.uid);
        const userProfile = await userData.fetchProfile();
        if (userProfile) {
            userName = userProfile.displayName || 'anonymous';
        }
        console.log('Now save');
        const uuid = crypto.randomUUID();
        const photoData = {
            id: uuid,
            userId: req.user.uid,
            userName: userName,
            imageURL: uploadResult.imageURL,
            thumbnailURL: uploadResult.thumbnailURL,
            caption: caption || '',
            status: 'active',
            contentFlag: [],
            createdAt: new Date(),
            updatedAt: new Date(),
            width: uploadResult.width,
            height: uploadResult.height,
            fileSize: uploadResult.fileSize
        };
        const photoRef = await firestore.collection('photos').doc(uuid).set(photoData);
        const response = {
            success: true,
            data: Object.assign({ id: uuid }, uploadResult),
            message: 'Photo uploaded successfully'
        };
        res.status(201).json(response);
    }
    catch (error) {
        console.error('Error uploading photo:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to upload photo'
        });
    }
}));
// Upload photo with file
router.post('/upload', 
//uploadRateLimit,
auth_1.authenticateUser, (req, res, next) => {
    console.log('Before multer - Content-Type:', req.headers['content-type']);
    console.log('Before multer - Body exists:', !!req.body);
    next();
}, upload_1.uploadSinglePhoto, 
//validateRequest(photoFileUploadSchema),
(0, errorHandler_1.handleAsync)(async (req, res) => {
    const firestore = admin.firestore();
    console.log('Upload request received:', {
        hasFile: !!req.file,
        body: req.body,
        headers: req.headers['content-type'],
        files: req.files
    });
    if (!req.file) {
        res.status(400).json({
            success: false,
            error: 'No photo file provided'
        });
        return;
    }
    try {
        // Upload file to Firebase Storage and process
        const uploadResult = await (0, storageUtils_1.uploadPhotoToStorage)(req.file.buffer, req.user.uid, req.file.originalname);
        // Get user profile for display name
        let userName = 'anonymous';
        const userData = new users_1.UserData(req.user.uid);
        const userProfile = await userData.fetchProfile();
        if (userProfile) {
            userName = userProfile.displayName || 'anonymous';
        }
        const photoData = {
            userId: req.user.uid,
            userName: userName,
            imageURL: uploadResult.imageURL,
            thumbnailURL: uploadResult.thumbnailURL,
            caption: req.body.caption || '',
            status: 'active',
            contentFlag: [],
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
            width: uploadResult.width,
            height: uploadResult.height,
            fileSize: uploadResult.fileSize
        };
        const photoRef = await firestore.collection('photos').add(photoData);
        const response = {
            success: true,
            data: Object.assign({ id: photoRef.id }, uploadResult),
            message: 'Photo uploaded successfully'
        };
        res.status(201).json(response);
    }
    catch (error) {
        console.error('Error uploading photo:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to upload photo'
        });
    }
}));
// Upload new photo (legacy endpoint with URLs)
router.post('/', rateLimit_1.uploadRateLimit, auth_1.authenticateUser, (0, validation_1.validateRequest)(validation_1.photoUploadSchema), (0, errorHandler_1.handleAsync)(async (req, res) => {
    const firestore = admin.firestore();
    const { caption, imageURL, thumbnailURL, width, height, fileSize } = req.body;
    if (!imageURL) {
        throw new Error('Image URL is required');
    }
    let userName = 'anonynous';
    const userData = new users_1.UserData(req.user.uid);
    const userProfile = await userData.fetchProfile();
    if (userProfile) {
        userName = userProfile.displayName || 'anonymous';
    }
    const photoData = {
        userId: req.user.uid,
        userName: userName,
        imageURL,
        thumbnailURL,
        caption,
        status: 'active',
        contentFlag: [],
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        width,
        height,
        fileSize
    };
    const photoRef = await firestore.collection('photos').add(photoData);
    const response = {
        success: true,
        data: { id: photoRef.id },
        message: 'Photo uploaded successfully'
    };
    res.status(201).json(response);
}));
// Get user's own photos
router.get('/', rateLimit_1.generalRateLimit, auth_1.authenticateUser, (0, validation_1.validateQuery)(validation_1.paginationSchema), (0, errorHandler_1.handleAsync)(async (req, res) => {
    const firestore = admin.firestore();
    const { page = 1, limit = 20 } = req.query;
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
    const offset = (pageNum - 1) * limitNum;
    const [snapshot, totalSnapshot] = await Promise.all([
        firestore.collection('photos')
            .where('userId', '==', req.user.uid)
            .where('status', '==', 'active')
            .orderBy('createdAt', 'desc')
            .offset(offset)
            .limit(limitNum)
            .get(),
        firestore.collection('photos')
            .where('userId', '==', req.user.uid)
            .where('status', '==', 'active')
            .count()
            .get()
    ]);
    const photos = snapshot.docs.map(doc => (Object.assign({}, (0, firebaseUtils_1.convertTimestamps)(doc.data()))));
    const total = totalSnapshot.data().count;
    const totalPages = Math.ceil(total / limitNum);
    const response = {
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
    res.json(response);
}));
// Get all public photos (photo wall)
router.get('/all', rateLimit_1.generalRateLimit, auth_1.authenticateUser, (0, validation_1.validateQuery)(validation_1.paginationSchema), (0, errorHandler_1.handleAsync)(async (req, res) => {
    const firestore = admin.firestore();
    const { page = 1, limit = 20 } = req.query;
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
    const offset = (pageNum - 1) * limitNum;
    // Get all active photos from users with public profiles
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
    const total = totalSnapshot.data().count;
    const totalPages = Math.ceil(total / limitNum);
    const response = {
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
    res.json(response);
}));
// Get specific photo details
router.get('/:photoId', rateLimit_1.generalRateLimit, auth_1.authenticateUser, (0, validation_1.validateParams)(validation_1.photoIdSchema), (0, errorHandler_1.handleAsync)(async (req, res) => {
    const firestore = admin.firestore();
    const { photoId } = req.params;
    const photoDoc = await firestore.collection('photos').doc(photoId).get();
    if (!photoDoc.exists) {
        throw (0, errorHandler_1.NotFoundError)('Photo not found');
    }
    const photoData = Object.assign({}, (0, firebaseUtils_1.convertTimestamps)(photoDoc.data()));
    // Check if user can view this photo
    if (photoData.status !== 'active') {
        throw (0, errorHandler_1.NotFoundError)('Photo not found');
    }
    // Check if the photo owner's profile is public or if user is owner/admin
    // commented because req.user.role is not a property of UserRecord. We need to instead load the calling user to check their role.
    // if (photoData.userId !== req.user.uid && req.user.role !== 'admin') {
    //   const ownerDoc = await firestore.collection('users').doc(photoData.userId).get();
    //   const ownerData = ownerDoc.data() as User;
    //   if (!ownerData.isProfilePublic) {
    //     throw NotFoundError('Photo not found');
    //   }
    // }
    const response = {
        success: true,
        data: photoData
    };
    res.json(response);
}));
// Update photo caption
router.put('/:photoId', (0, rateLimit_1.userBasedRateLimit)(20, 15 * 60 * 1000), auth_1.authenticateUser, (0, validation_1.validateParams)(validation_1.photoIdSchema), (0, validation_1.validateRequest)(validation_1.photoUpdateSchema), (0, errorHandler_1.handleAsync)(async (req, res) => {
    const firestore = admin.firestore();
    const { photoId } = req.params;
    const { caption } = req.body;
    const photoDoc = await firestore.collection('photos').doc(photoId).get();
    if (!photoDoc.exists) {
        throw (0, errorHandler_1.NotFoundError)('Photo not found');
    }
    const photoData = photoDoc.data();
    // Check ownership
    if (photoData.userId !== req.user.uid) {
        throw (0, errorHandler_1.AuthorizationError)('You can only update your own photos');
    }
    await firestore.collection('photos').doc(photoId).update({
        caption,
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });
    const response = {
        success: true,
        message: 'Photo updated successfully'
    };
    res.json(response);
}));
// Delete photo
router.delete('/:photoId', (0, rateLimit_1.userBasedRateLimit)(20, 15 * 60 * 1000), auth_1.authenticateUser, (0, validation_1.validateParams)(validation_1.photoIdSchema), (0, errorHandler_1.handleAsync)(async (req, res) => {
    const firestore = admin.firestore();
    const { photoId } = req.params;
    const photoDoc = await firestore.collection('photos').doc(photoId).get();
    if (!photoDoc.exists) {
        throw (0, errorHandler_1.NotFoundError)('Photo not found');
    }
    const photoData = photoDoc.data();
    // Check ownership
    if (photoData.userId !== req.user.uid) {
        const userData = new users_1.UserData(req.user.uid);
        const userProfile = await userData.fetchProfile();
        if (userProfile.role !== 'admin') {
            throw (0, errorHandler_1.AuthorizationError)('You can only delete your own photos');
        }
    }
    // Soft delete
    await firestore.collection('photos').doc(photoId).update({
        status: 'deleted',
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });
    // Clean up storage files (async, don't wait for completion)
    if (photoData.imageURL && photoData.thumbnailURL) {
        (0, storageUtils_1.deletePhotoFromStorage)(photoData.imageURL, photoData.thumbnailURL).catch(err => {
            console.error('Error cleaning up storage files:', err);
        });
    }
    const response = {
        success: true,
        message: 'Photo deleted successfully'
    };
    res.json(response);
}));
// Report photo
router.post('/:photoId/report', (0, rateLimit_1.userBasedRateLimit)(10, 60 * 60 * 1000), // 10 reports per hour
auth_1.authenticateUser, (0, validation_1.validateParams)(validation_1.photoIdSchema), (0, validation_1.validateRequest)(validation_1.reportSchema), (0, errorHandler_1.handleAsync)(async (req, res) => {
    var _a;
    const firestore = admin.firestore();
    const { photoId } = req.params;
    const { reason, notes } = req.body;
    const photoDoc = await firestore.collection('photos').doc(photoId).get();
    if (!photoDoc.exists) {
        throw (0, errorHandler_1.NotFoundError)('Photo not found');
    }
    const photoData = photoDoc.data();
    if (photoData.status !== 'active') {
        throw (0, errorHandler_1.NotFoundError)('Photo not found');
    }
    // Can't report own content
    if (photoData.userId === req.user.uid) {
        throw (0, errorHandler_1.AuthorizationError)('You cannot report your own content');
    }
    // Check if user already reported this photo
    const existingReport = (_a = photoData.contentFlag) === null || _a === void 0 ? void 0 : _a.find(report => report.reportedByUserId === req.user.uid);
    if (existingReport) {
        throw (0, errorHandler_1.AuthorizationError)('You have already reported this photo');
    }
    const reportData = {
        reportedDate: admin.firestore.FieldValue.serverTimestamp(),
        reportedByUserId: req.user.uid,
        reportedByName: req.user.email,
        reviewStatus: 'pending',
        reason,
        notes: notes || ''
    };
    // Add to photo's content flag array
    await firestore.collection('photos').doc(photoId).update({
        contentFlag: admin.firestore.FieldValue.arrayUnion(reportData)
    });
    // Create separate report document for admin dashboard
    await firestore.collection('reports').add({
        reportedContentId: photoId,
        contentType: 'photo',
        reporterUserId: req.user.uid,
        reporterUserName: req.user.email,
        reason,
        status: 'pending',
        reportedAt: admin.firestore.FieldValue.serverTimestamp(),
        notes: notes || ''
    });
    const response = {
        success: true,
        message: 'Photo reported successfully'
    };
    res.json(response);
}));
//# sourceMappingURL=photos.js.map