import { Router, Response } from 'express';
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
import { handleAsync } from '../utils/errorHandler';
import { generalRateLimit, uploadRateLimit, userBasedRateLimit } from '../middleware/rateLimit';
import { uploadSinglePhoto, UploadRequest } from '../middleware/upload';
import { photoService } from '../services';

const router = Router();

// Upload photo with base64 (React Native compatible)
router.post('/upload-base64',
  uploadRateLimit,
  authenticateUser,
  validateRequest(photoUploadSchema),
  handleAsync(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { caption, imageData, fileName, mimeType } = req.body;
    
    const result = await photoService.uploadPhotoBase64(req.user, {
      caption,
      imageData,
      fileName,
      mimeType
    });
    
    res.status(201).json(result);
  })
);

// Upload photo with file
router.post('/upload',
  uploadRateLimit,
  authenticateUser,
  uploadSinglePhoto,
  validateRequest(photoFileUploadSchema),
  handleAsync(async (req: UploadRequest & AuthenticatedRequest, res: Response): Promise<void> => {
    const { caption } = req.body;
    
    const result = await photoService.uploadPhotoMultipart(req.user, {
      caption,
      file: req.file!
    });
    
    res.status(201).json(result);
  })
);

// Upload new photo (legacy endpoint with URLs)
router.post('/',
  uploadRateLimit,
  authenticateUser,
  validateRequest(photoUploadSchema),
  handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const { caption, imageURL, thumbnailURL, width, height, fileSize } = req.body;

    const result = await photoService.createPhoto(req.user, {
      caption,
      imageURL,
      thumbnailURL,
      width,
      height,
      fileSize
    });

    res.status(201).json(result);
  })
);

// Get user's own photos
router.get('/',
  generalRateLimit,
  authenticateUser,
  validateQuery(paginationSchema),
  handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const { page, limit } = req.query;
    
    const result = await photoService.getUserPhotos(req.user, {
      page: page ? parseInt(page as string) : undefined,
      limit: limit ? parseInt(limit as string) : undefined
    });

    res.json(result);
  })
);

// Get all public photos (photo wall)
router.get('/all',
  generalRateLimit,
  authenticateUser,
  validateQuery(paginationSchema),
  handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const { page, limit } = req.query;
    
    const result = await photoService.getPublicPhotos(req.user, {
      page: page ? parseInt(page as string) : undefined,
      limit: limit ? parseInt(limit as string) : undefined
    });

    res.json(result);
  })
);

// Get specific photo details
router.get('/:photoId',
  generalRateLimit,
  authenticateUser,
  validateParams(photoIdSchema),
  handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const { photoId } = req.params;
    
    const result = await photoService.getPhotoById(photoId, req.user);
    res.json(result);
  })
);

// Update photo caption
router.put('/:photoId',
  userBasedRateLimit(20, 15 * 60 * 1000),
  authenticateUser,
  validateParams(photoIdSchema),
  validateRequest(photoUpdateSchema),
  handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const { photoId } = req.params;
    const { caption } = req.body;

    const result = await photoService.updatePhoto(photoId, req.user, { caption });
    res.json(result);
  })
);

// Delete photo
router.delete('/:photoId',
  userBasedRateLimit(20, 15 * 60 * 1000),
  authenticateUser,
  validateParams(photoIdSchema),
  handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const { photoId } = req.params;

    const result = await photoService.deletePhoto(photoId, req.user);
    res.json(result);
  })
);

// Report photo
router.post('/:photoId/report',
  //userBasedRateLimit(10, 60 * 60 * 1000), // 10 reports per hour
  authenticateUser,
  //validateParams(photoIdSchema),
  //validateRequest(reportSchema),
  handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const { photoId } = req.params;
    const { reason, notes } = req.body;
    console.log('Report reason:', reason, 'Notes:', notes, 'userId:', req.user.uid, 'photoId:', photoId);
    const result = await photoService.reportPhoto(photoId, null, req.user, reason, notes);
    res.json(result);
  })
);

export { router as photosRouter };