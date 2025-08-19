"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.adminRouter = void 0;
const express_1 = __importDefault(require("express"));
const auth_1 = require("../middleware/auth");
const errorHandler_1 = require("../utils/errorHandler");
const validation_1 = require("../utils/validation");
const services_1 = require("../services");
const joi_1 = __importDefault(require("joi"));
const router = express_1.default.Router();
exports.adminRouter = router;
// Apply authentication and admin requirement to all admin routes
router.use(auth_1.authenticateUser);
router.use(auth_1.requireAdmin);
// Content moderation endpoints
// Get all pending reports
router.get('/content-reports', (0, validation_1.validateQuery)(joi_1.default.object({
    page: joi_1.default.number().integer().min(1).default(1),
    limit: joi_1.default.number().integer().min(1).max(50).default(20),
    status: joi_1.default.string().valid('pending', 'accepted', 'rejected').optional(),
    contentType: joi_1.default.string().valid('photo', 'userMessage').optional()
})), (0, errorHandler_1.handleAsync)(async (req, res) => {
    const { page = 1, limit = 20, status, contentType } = req.query;
    const filters = Object.assign(Object.assign({}, (status && { reviewStatus: status })), (contentType && { contentType: contentType }));
    const result = await services_1.adminService.getContentReports(filters, { page: Number(page), limit: Number(limit) });
    return res.json(result);
}));
// Review a specific report
router.post('/content-reports/:reportId/review', (0, validation_1.validateRequest)(joi_1.default.object({
    action: joi_1.default.string().valid('accept', 'reject').required(),
    notes: joi_1.default.string().optional().allow('')
})), (0, errorHandler_1.handleAsync)(async (req, res) => {
    const { reportId } = req.params;
    const { action, notes } = req.body;
    const adminUser = req.user;
    const result = await services_1.adminService.reviewReport(reportId, adminUser, { action: action, notes });
    return res.json(result);
}));
// User management endpoints
// Get all users with filtering
router.get('/users', (0, validation_1.validateQuery)(joi_1.default.object({
    page: joi_1.default.number().integer().min(1).default(1),
    limit: joi_1.default.number().integer().min(1).max(50).default(20),
    status: joi_1.default.string().valid('active', 'disabled', 'deleted').optional(),
    role: joi_1.default.string().valid('user', 'admin').optional(),
    search: joi_1.default.string().optional()
})), (0, errorHandler_1.handleAsync)(async (req, res) => {
    const { page = 1, limit = 20, status, role, search } = req.query;
    const filters = Object.assign(Object.assign(Object.assign({}, (status && { status: status })), (role && { role: role })), (search && { search: search }));
    const result = await services_1.adminService.getUsers(filters, { page: Number(page), limit: Number(limit) });
    return res.json(result);
}));
// Update user status
router.put('/users/:userId/status', (0, validation_1.validateRequest)(joi_1.default.object({
    status: joi_1.default.string().valid('active', 'disabled').required(),
    reason: joi_1.default.string().optional().allow('')
})), (0, errorHandler_1.handleAsync)(async (req, res) => {
    const { userId } = req.params;
    const { status, reason } = req.body;
    const adminUser = req.user;
    const result = await services_1.adminService.updateUserStatus(userId, adminUser, { status: status, reason });
    return res.json(result);
}));
// Delete content (photos and messages)
router.delete('/content/:contentType/:contentId', (0, validation_1.validateRequest)(joi_1.default.object({
    reason: joi_1.default.string().optional().allow('')
})), (0, errorHandler_1.handleAsync)(async (req, res) => {
    const { contentType, contentId } = req.params;
    const { reason } = req.body;
    const adminUser = req.user;
    const result = await services_1.adminService.deleteContent(contentType, contentId, adminUser, { reason });
    return res.json(result);
}));
// Get admin activity log
router.get('/activity', (0, validation_1.validateQuery)(joi_1.default.object({
    page: joi_1.default.number().integer().min(1).default(1),
    limit: joi_1.default.number().integer().min(1).max(50).default(20),
    adminId: joi_1.default.string().optional(),
    action: joi_1.default.string().optional()
})), (0, errorHandler_1.handleAsync)(async (req, res) => {
    const { page = 1, limit = 20, adminId, action } = req.query;
    const filters = Object.assign(Object.assign({}, (adminId && { adminId: adminId })), (action && { action: action }));
    const result = await services_1.adminService.getAdminActivity(filters, { page: Number(page), limit: Number(limit) });
    return res.json(result);
}));
//# sourceMappingURL=admin.js.map