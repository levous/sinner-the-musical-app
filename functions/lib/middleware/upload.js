"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadSinglePhoto = exports.upload = void 0;
const multer_1 = __importDefault(require("multer"));
// Configure multer for file uploads
const storage = multer_1.default.memoryStorage();
// File filter to only allow images
const fileFilter = (_req, file, cb) => {
    // Allow only image files
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    }
    else {
        cb(new Error('Only image files are allowed'));
    }
    console.log('File upload attempt:', {
        originalname: file.originalname,
        mimetype: file.mimetype,
        size: file.size
    });
};
// Configure multer with limits and file filter
exports.upload = (0, multer_1.default)({
    storage,
    fileFilter,
    limits: {
        fileSize: 10 * 1024 * 1024, // 10MB limit
        files: 1 // Only one file at a time
    }
});
// Middleware specifically for single photo upload with error handling
const uploadSinglePhoto = (req, res, next) => {
    const singleUpload = exports.upload.single('photo');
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
exports.uploadSinglePhoto = uploadSinglePhoto;
//# sourceMappingURL=upload.js.map