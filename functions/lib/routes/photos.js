"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.photosRouter = void 0;
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const validation_1 = require("../utils/validation");
const errorHandler_1 = require("../utils/errorHandler");
const rateLimit_1 = require("../middleware/rateLimit");
const upload_1 = require("../middleware/upload");
const services_1 = require("../services");
const router = (0, express_1.Router)();
exports.photosRouter = router;
// Upload photo with base64 (React Native compatible)
router.post('/upload-base64', rateLimit_1.uploadRateLimit, auth_1.authenticateUser, (0, validation_1.validateRequest)(validation_1.photoUploadSchema), (0, errorHandler_1.handleAsync)(async (req, res) => {
    const { caption, imageData, fileName, mimeType } = req.body;
    const result = await services_1.photoService.uploadPhotoBase64(req.user, {
        caption,
        imageData,
        fileName,
        mimeType
    });
    res.status(201).json(result);
}));
// Upload photo with file
router.post('/upload', rateLimit_1.uploadRateLimit, auth_1.authenticateUser, upload_1.uploadSinglePhoto, (0, validation_1.validateRequest)(validation_1.photoFileUploadSchema), (0, errorHandler_1.handleAsync)(async (req, res) => {
    const { caption } = req.body;
    const result = await services_1.photoService.uploadPhotoMultipart(req.user, {
        caption,
        file: req.file
    });
    res.status(201).json(result);
}));
// Upload new photo (legacy endpoint with URLs)
router.post('/', rateLimit_1.uploadRateLimit, auth_1.authenticateUser, (0, validation_1.validateRequest)(validation_1.photoUploadSchema), (0, errorHandler_1.handleAsync)(async (req, res) => {
    const { caption, imageURL, thumbnailURL, width, height, fileSize } = req.body;
    const result = await services_1.photoService.createPhoto(req.user, {
        caption,
        imageURL,
        thumbnailURL,
        width,
        height,
        fileSize
    });
    res.status(201).json(result);
}));
// Get user's own photos
router.get('/', rateLimit_1.generalRateLimit, auth_1.authenticateUser, (0, validation_1.validateQuery)(validation_1.paginationSchema), (0, errorHandler_1.handleAsync)(async (req, res) => {
    const { page, limit } = req.query;
    const result = await services_1.photoService.getUserPhotos(req.user, {
        page: page ? parseInt(page) : undefined,
        limit: limit ? parseInt(limit) : undefined
    });
    res.json(result);
}));
// Get all public photos (photo wall)
router.get('/all', rateLimit_1.generalRateLimit, auth_1.authenticateUser, (0, validation_1.validateQuery)(validation_1.paginationSchema), (0, errorHandler_1.handleAsync)(async (req, res) => {
    const { page, limit } = req.query;
    const result = await services_1.photoService.getPublicPhotos(req.user, {
        page: page ? parseInt(page) : undefined,
        limit: limit ? parseInt(limit) : undefined
    });
    res.json(result);
}));
// Get specific photo details
router.get('/:photoId', rateLimit_1.generalRateLimit, auth_1.authenticateUser, (0, validation_1.validateParams)(validation_1.photoIdSchema), (0, errorHandler_1.handleAsync)(async (req, res) => {
    const { photoId } = req.params;
    const result = await services_1.photoService.getPhotoById(photoId, req.user);
    res.json(result);
}));
// Update photo caption
router.put('/:photoId', (0, rateLimit_1.userBasedRateLimit)(20, 15 * 60 * 1000), auth_1.authenticateUser, (0, validation_1.validateParams)(validation_1.photoIdSchema), (0, validation_1.validateRequest)(validation_1.photoUpdateSchema), (0, errorHandler_1.handleAsync)(async (req, res) => {
    const { photoId } = req.params;
    const { caption } = req.body;
    const result = await services_1.photoService.updatePhoto(photoId, req.user, { caption });
    res.json(result);
}));
// Delete photo
router.delete('/:photoId', (0, rateLimit_1.userBasedRateLimit)(20, 15 * 60 * 1000), auth_1.authenticateUser, (0, validation_1.validateParams)(validation_1.photoIdSchema), (0, errorHandler_1.handleAsync)(async (req, res) => {
    const { photoId } = req.params;
    const result = await services_1.photoService.deletePhoto(photoId, req.user);
    res.json(result);
}));
// Report photo
router.post('/:photoId/report', 
//userBasedRateLimit(10, 60 * 60 * 1000), // 10 reports per hour
auth_1.authenticateUser, 
//validateParams(photoIdSchema),
//validateRequest(reportSchema),
(0, errorHandler_1.handleAsync)(async (req, res) => {
    const { photoId } = req.params;
    const { reason, notes } = req.body;
    console.log('Report reason:', reason, 'Notes:', notes, 'userId:', req.user.uid, 'photoId:', photoId);
    const result = await services_1.photoService.reportPhoto(photoId, null, req.user, reason, notes);
    res.json(result);
}));
//# sourceMappingURL=photos.js.map