import multer from 'multer';
import { Request } from 'express';

// Configure multer for file uploads
const storage = multer.memoryStorage();

// File filter to only allow images
const fileFilter = (_req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  // Allow only image files
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed'));
  }
  console.log('File upload attempt:', {
    originalname: file.originalname,
    mimetype: file.mimetype,
    size: file.size
  });
};

// Configure multer with limits and file filter
export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
    files: 1 // Only one file at a time
  }
});

// Middleware specifically for single photo upload with error handling
export const uploadSinglePhoto = (req: Request, res: any, next: any) => {
  const singleUpload = upload.single('photo');
  singleUpload(req, res, (err) => {
    if (err) {
      console.error('Multer error:', err);
      return res.status(400).json({
        success: false,
        error: `File upload error: ${err.message}`
      });
    }
    console.log('Multer completed - File:', !!req.file);
    next();
  });
};

// Type for request with uploaded file
export interface UploadRequest extends Request {
  file?: Express.Multer.File;
}