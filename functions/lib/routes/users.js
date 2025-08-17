"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.usersRouter = void 0;
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const services_1 = require("../services");
const errorHandler_1 = require("../utils/errorHandler");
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
// Get public user profile
router.get('/:userId', (0, errorHandler_1.handleAsync)(async (req, res) => {
    const { userId } = req.params;
    const user = await services_1.userService.getPublicProfile(userId);
    res.json(user);
}));
exports.usersRouter = router;
//# sourceMappingURL=users.js.map