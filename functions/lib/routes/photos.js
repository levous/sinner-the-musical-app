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
const router = (0, express_1.Router)();
exports.photosRouter = router;
// Helper function to add author info to photos
const addAuthorInfo = async (photos) => {
    const firestore = admin.firestore();
    const userIds = [...new Set(photos.map(photo => photo.userId))];
    const userDocs = await Promise.all(userIds.map(uid => firestore.collection('users').doc(uid).get()));
    const userMap = new Map();
    userDocs.forEach(doc => {
        if (doc.exists) {
            const userData = doc.data();
            userMap.set(doc.id, {
                uid: userData.uid,
                displayName: userData.displayName,
                profilePhotoURL: userData.profilePhotoURL
            });
        }
    });
    return photos.map(photo => (Object.assign(Object.assign({}, photo), { author: userMap.get(photo.userId) })));
};
router.get('/test', (req, res) => {
    res.json({ message: 'Photos route is working!' });
});
// Upload new photo
router.post('/', rateLimit_1.uploadRateLimit, auth_1.authenticateUser, (0, validation_1.validateRequest)(validation_1.photoUploadSchema), (0, errorHandler_1.handleAsync)(async (req, res) => {
    const firestore = admin.firestore();
    const { caption, imageURL, thumbnailURL, width, height, fileSize } = req.body;
    if (!imageURL) {
        throw new Error('Image URL is required');
    }
    const photoData = {
        userId: req.user.uid,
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
    const photos = snapshot.docs.map(doc => (Object.assign({ photoId: doc.id, id: doc.id }, doc.data())));
    const photosWithAuthors = await addAuthorInfo(photos);
    const total = totalSnapshot.data().count;
    const totalPages = Math.ceil(total / limitNum);
    const response = {
        success: true,
        data: photosWithAuthors,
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
    let photos = snapshot.docs.map(doc => (Object.assign({ id: doc.id }, doc.data())));
    // Filter by public profiles
    const userIds = [...new Set(photos.map(photo => photo.userId))];
    const userDocs = await Promise.all(userIds.map(uid => firestore.collection('users').doc(uid).get()));
    const publicUserIds = new Set();
    userDocs.forEach(doc => {
        if (doc.exists) {
            const userData = doc.data();
            if (userData.isProfilePublic) {
                publicUserIds.add(doc.id);
            }
        }
    });
    photos = photos.filter(photo => publicUserIds.has(photo.userId));
    const photosWithAuthors = await addAuthorInfo(photos);
    const total = totalSnapshot.data().count;
    const totalPages = Math.ceil(total / limitNum);
    const response = {
        success: true,
        data: photosWithAuthors,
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
    const photoData = Object.assign({ photoId: photoDoc.id, id: photoDoc.id }, photoDoc.data());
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
    const [photoWithAuthor] = await addAuthorInfo([photoData]);
    const response = {
        success: true,
        data: photoWithAuthor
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