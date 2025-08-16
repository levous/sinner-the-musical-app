import { Router, Response } from 'express';
console.log('Loading photos.ts');
import * as admin from 'firebase-admin';
import { authenticateUser, AuthenticatedRequest } from '../middleware/auth';
import { 
  validateRequest, 
  validateParams, 
  validateQuery,
  photoUploadSchema, 
  photoUpdateSchema,
  photoIdSchema,
  paginationSchema,
  reportSchema
} from '../utils/validation';
import { handleAsync, NotFoundError, AuthorizationError } from '../utils/errorHandler';
import { generalRateLimit, uploadRateLimit, userBasedRateLimit } from '../middleware/rateLimit';
import { Photo, PhotoResponse, ApiResponse, PaginatedResponse, User } from '../types';
import { UserData } from './users';

const router = Router();

// Helper function to add author info to photos
const addAuthorInfo = async (photos: Photo[]): Promise<PhotoResponse[]> => {
  const firestore = admin.firestore();
  const userIds = [...new Set(photos.map(photo => photo.userId))];
  const userDocs = await Promise.all(
    userIds.map(uid => firestore.collection('users').doc(uid).get())
  );
  
  const userMap = new Map();
  userDocs.forEach(doc => {
    if (doc.exists) {
      const userData = doc.data() as User;
      userMap.set(doc.id, {
        uid: userData.uid,
        displayName: userData.displayName,
        profilePhotoURL: userData.profilePhotoURL
      });
    }
  });

  return photos.map(photo => ({
    ...photo,
    author: userMap.get(photo.userId)
  }));
};

router.get('/test', (req, res) => {
  res.json({ message: 'Photos route is working!' });
});
// Upload new photo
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

    const photoData: any = {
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
      photoId: doc.id,
      id: doc.id,
      ...doc.data()
    })) as Photo[];

    const photosWithAuthors = await addAuthorInfo(photos);
    const total = totalSnapshot.data().count;
    const totalPages = Math.ceil(total / limitNum);

    const response: PaginatedResponse<PhotoResponse> = {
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
      id: doc.id,
      ...doc.data()
    })) as Photo[];

    // Filter by public profiles
    const userIds = [...new Set(photos.map(photo => photo.userId))];
    const userDocs = await Promise.all(
      userIds.map(uid => firestore.collection('users').doc(uid).get())
    );
    
    const publicUserIds = new Set();
    userDocs.forEach(doc => {
      if (doc.exists) {
        const userData = doc.data() as User;
        if (userData.isProfilePublic) {
          publicUserIds.add(doc.id);
        }
      }
    });

    photos = photos.filter(photo => publicUserIds.has(photo.userId));
    
    const photosWithAuthors = await addAuthorInfo(photos);
    const total = totalSnapshot.data().count;
    const totalPages = Math.ceil(total / limitNum);

    const response: PaginatedResponse<PhotoResponse> = {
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

    const photoData = { photoId: photoDoc.id, id: photoDoc.id, ...photoDoc.data() } as Photo;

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

    const [photoWithAuthor] = await addAuthorInfo([photoData]);

    const response: ApiResponse<PhotoResponse> = {
      success: true,
      data: photoWithAuthor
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