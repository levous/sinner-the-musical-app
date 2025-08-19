"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.usersRouter = void 0;
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const validation_1 = require("../utils/validation");
const services_1 = require("../services");
const errorHandler_1 = require("../utils/errorHandler");
const rateLimit_1 = require("../middleware/rateLimit");
const router = (0, express_1.Router)();
// Get own profile
router.get('/profile', auth_1.authenticateUser, (0, errorHandler_1.handleAsync)(async (req, res) => {
    const user = await services_1.userService.getUserProfile(req.user);
    res.json(user);
}));
// Update own profile
router.put('/profile', auth_1.authenticateUser, (0, errorHandler_1.handleAsync)(async (req, res) => {
    const { displayName, isProfilePublic, allowPhotoDownload } = req.body;
    await services_1.userService.updateUserProfile(req.user, {
        displayName,
        isProfilePublic,
        allowPhotoDownload
    });
    res.json({
        success: true,
        message: 'Profile updated successfully'
    });
}));
// Get all users with optional search
router.get('/', rateLimit_1.generalRateLimit, auth_1.authenticateUser, (0, validation_1.validateQuery)(validation_1.paginationSchema), (0, errorHandler_1.handleAsync)(async (req, res) => {
    const { page, limit, q } = req.query;
    const result = await services_1.userService.getAllUsers({
        page: page ? parseInt(page) : undefined,
        limit: limit ? parseInt(limit) : undefined
    }, q);
    res.json(result);
}));
// Search users by query
router.get('/search', rateLimit_1.generalRateLimit, auth_1.authenticateUser, (0, validation_1.validateQuery)(validation_1.paginationSchema), (0, errorHandler_1.handleAsync)(async (req, res) => {
    const { page, limit, q } = req.query;
    if (!q || typeof q !== 'string') {
        res.status(400).json({
            success: false,
            message: 'Search query is required'
        });
        return;
    }
    const result = await services_1.userService.searchUsers(q, {
        page: page ? parseInt(page) : undefined,
        limit: limit ? parseInt(limit) : undefined
    });
    res.json(result);
}));
// Get public user profile
router.get('/:userId', (0, errorHandler_1.handleAsync)(async (req, res) => {
    const { userId } = req.params;
    const user = await services_1.userService.getPublicProfile(userId);
    res.json(user);
}));
exports.usersRouter = router;
//# sourceMappingURL=users.js.map