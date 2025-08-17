import { Router, Response } from 'express';
console.log('Loading photos.ts');
import * as admin from 'firebase-admin';
import { authenticateUser, AuthenticatedRequest } from '../middleware/auth';
import { 
  validateRequest, 
  validateParams, 
  validateQuery,
  photoUploadSchema, 
  photoFileUploadSchema,
  photoUpdateSchema,
  photoIdSchema,
  paginationSchema,
  reportSchema
} from '../utils/validation';
import { handleAsync, NotFoundError, AuthorizationError } from '../utils/errorHandler';
import { generalRateLimit, uploadRateLimit, userBasedRateLimit } from '../middleware/rateLimit';
import { Photo, ApiResponse, PaginatedResponse } from '../types';
import { UserData } from './users';
import { convertTimestamps } from '../utils/firebaseUtils';
import { uploadSinglePhoto, UploadRequest } from '../middleware/upload';
import { uploadPhotoToStorage, deletePhotoFromStorage } from '../utils/storageUtils';
import * as crypto from 'crypto';
const router = Router();

// Upload photo with base64 (React Native compatible)
router.post('/upload-base64',
  //uploadRateLimit,
  authenticateUser,
  //validateRequest(photoUploadSchema),
  handleAsync(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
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
      const uploadResult = await uploadPhotoToStorage(
        imageBuffer,
        req.user.uid,
        fileName || `photo_${Date.now()}.jpg`
      );

      console.log('Upload result:', uploadResult);

      // Get user profile for display name
      let userName = 'anonymous';
      const userData = new UserData(req.user.uid);
      const userProfile = await userData.fetchProfile();
      if (userProfile) {
        userName = userProfile.displayName || 'anonymous';
      }

      console.log('Now save');

      const uuid = crypto.randomUUID();
      const photoData: any = {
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

      const response: ApiResponse = {
        success: true,
        data: { 
          id: uuid,
          ...uploadResult 
        },
        message: 'Photo uploaded successfully'
      };

      res.status(201).json(response);
    } catch (error) {
      console.error('Error uploading photo:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to upload photo'
      });
    }
  })
);

// Upload photo with file
router.post('/upload',
  //uploadRateLimit,
  authenticateUser,
  (req, res, next) => {
    console.log('Before multer - Content-Type:', req.headers['content-type']);
    console.log('Before multer - Body exists:', !!req.body);
    next();
  },
  uploadSinglePhoto,
  //validateRequest(photoFileUploadSchema),
  handleAsync(async (req: UploadRequest & AuthenticatedRequest, res: Response): Promise<void> => {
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
      const uploadResult = await uploadPhotoToStorage(
        req.file.buffer,
        req.user.uid,
        req.file.originalname
      );

      // Get user profile for display name
      let userName = 'anonymous';
      const userData = new UserData(req.user.uid);
      const userProfile = await userData.fetchProfile();
      if (userProfile) {
        userName = userProfile.displayName || 'anonymous';
      }

      const photoData: any = {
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

      const response: ApiResponse = {
        success: true,
        data: { 
          id: photoRef.id,
          ...uploadResult 
        },
        message: 'Photo uploaded successfully'
      };

      res.status(201).json(response);
    } catch (error) {
      console.error('Error uploading photo:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to upload photo'
      });
    }
  })
);

// Upload new photo (legacy endpoint with URLs)
router.post('/',
  uploadRateLimit,
  authenticateUser,
  validateRequest(photoUploadSchema),
  handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const firestore = admin.firestore();
    const { caption, imageURL, thumbnailURL, width, height, fileSize } = req.body;

    if (!imageURL) {
      throw new Error('Image URL is required');
    }

    let userName = 'anonynous';
    const userData = new UserData(req.user.uid);
    const userProfile = await userData.fetchProfile();
    if (userProfile) {
      userName = userProfile.displayName || 'anonymous';
    }

    const photoData: any = {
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

    const response: ApiResponse = {
      success: true,
      data: { id: photoRef.id },
      message: 'Photo uploaded successfully'
    };

    res.status(201).json(response);
  })
);

// Get user's own photos
router.get('/',
  generalRateLimit,
  authenticateUser,
  validateQuery(paginationSchema),
  handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const firestore = admin.firestore();
    const { page = 1, limit = 20 } = req.query;
    
    const pageNum = Math.max(1, parseInt(page as string));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit as string)));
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

    const photos = snapshot.docs.map(doc => ({
      ...convertTimestamps(doc.data())
    })) as Photo[];

    const total = totalSnapshot.data().count;
    const totalPages = Math.ceil(total / limitNum);

    const response: PaginatedResponse<Photo> = {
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
  })
);

// Get all public photos (photo wall)
router.get('/all',
  generalRateLimit,
  authenticateUser,
  validateQuery(paginationSchema),
  handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const firestore = admin.firestore();
    const { page = 1, limit = 20 } = req.query;
    
    const pageNum = Math.max(1, parseInt(page as string));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit as string)));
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

    let photos = snapshot.docs.map(doc => ({
      ...convertTimestamps(doc.data())
    })) as Photo[];

    const total = totalSnapshot.data().count;
    const totalPages = Math.ceil(total / limitNum);

    const response: PaginatedResponse<Photo> = {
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
  })
);

// Get specific photo details
router.get('/:photoId',
  generalRateLimit,
  authenticateUser,
  validateParams(photoIdSchema),
  handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const firestore = admin.firestore();
    const { photoId } = req.params;
    
    const photoDoc = await firestore.collection('photos').doc(photoId).get();

    if (!photoDoc.exists) {
      throw NotFoundError('Photo not found');
    }

    const photoData = { ...convertTimestamps(photoDoc.data()) } as Photo;

    // Check if user can view this photo
    if (photoData.status !== 'active') {
      throw NotFoundError('Photo not found');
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

    const response: ApiResponse<Photo> = {
      success: true,
      data: photoData
    };

    res.json(response);
  })
);

// Update photo caption
router.put('/:photoId',
  userBasedRateLimit(20, 15 * 60 * 1000),
  authenticateUser,
  validateParams(photoIdSchema),
  validateRequest(photoUpdateSchema),
  handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const firestore = admin.firestore();
    const { photoId } = req.params;
    const { caption } = req.body;

    const photoDoc = await firestore.collection('photos').doc(photoId).get();

    if (!photoDoc.exists) {
      throw NotFoundError('Photo not found');
    }

    const photoData = photoDoc.data() as Photo;

    // Check ownership
    if (photoData.userId !== req.user.uid) {
      throw AuthorizationError('You can only update your own photos');
    }

    await firestore.collection('photos').doc(photoId).update({
      caption,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    const response: ApiResponse = {
      success: true,
      message: 'Photo updated successfully'
    };

    res.json(response);
  })
);

// Delete photo
router.delete('/:photoId',
  userBasedRateLimit(20, 15 * 60 * 1000),
  authenticateUser,
  validateParams(photoIdSchema),
  handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const firestore = admin.firestore();
    const { photoId } = req.params;

    const photoDoc = await firestore.collection('photos').doc(photoId).get();

    if (!photoDoc.exists) {
      throw NotFoundError('Photo not found');
    }

    const photoData = photoDoc.data() as Photo;

    // Check ownership
    if (photoData.userId !== req.user.uid) {
      const userData = new UserData(req.user.uid);
      const userProfile = await userData.fetchProfile();
      if (userProfile.role !== 'admin') {
        throw AuthorizationError('You can only delete your own photos');
      }
    }

    // Soft delete
    await firestore.collection('photos').doc(photoId).update({
      status: 'deleted',
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    // Clean up storage files (async, don't wait for completion)
    if (photoData.imageURL && photoData.thumbnailURL) {
      deletePhotoFromStorage(photoData.imageURL, photoData.thumbnailURL).catch(err => {
        console.error('Error cleaning up storage files:', err);
      });
    }

    const response: ApiResponse = {
      success: true,
      message: 'Photo deleted successfully'
    };

    res.json(response);
  })
);

// Report photo
router.post('/:photoId/report',
  userBasedRateLimit(10, 60 * 60 * 1000), // 10 reports per hour
  authenticateUser,
  validateParams(photoIdSchema),
  validateRequest(reportSchema),
  handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const firestore = admin.firestore();
    const { photoId } = req.params;
    const { reason, notes } = req.body;

    const photoDoc = await firestore.collection('photos').doc(photoId).get();

    if (!photoDoc.exists) {
      throw NotFoundError('Photo not found');
    }

    const photoData = photoDoc.data() as Photo;

    if (photoData.status !== 'active') {
      throw NotFoundError('Photo not found');
    }

    // Can't report own content
    if (photoData.userId === req.user.uid) {
      throw AuthorizationError('You cannot report your own content');
    }

    // Check if user already reported this photo
    const existingReport = photoData.contentFlag?.find(
      report => report.reportedByUserId === req.user.uid
    );

    if (existingReport) {
      throw AuthorizationError('You have already reported this photo');
    }

    const reportData = {
      reportedDate: admin.firestore.FieldValue.serverTimestamp(),
      reportedByUserId: req.user.uid,
      reportedByName: req.user.email,
      reviewStatus: 'pending' as const,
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

    const response: ApiResponse = {
      success: true,
      message: 'Photo reported successfully'
    };

    res.json(response);
  })
);

export { router as photosRouter };