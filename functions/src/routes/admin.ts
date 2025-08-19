import express, { Response } from 'express';
import { authenticateUser, requireAdmin, AuthenticatedRequest } from '../middleware/auth';
import { handleAsync } from '../utils/errorHandler';
import { validateRequest, validateQuery } from '../utils/validation';
import { adminService } from '../services';
import Joi from 'joi';

const router = express.Router();

// Apply authentication and admin requirement to all admin routes
router.use(authenticateUser);
router.use(requireAdmin);

// Content moderation endpoints

// Get all pending reports
router.get('/content-reports', 
  validateQuery(Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(50).default(20),
    status: Joi.string().valid('pending', 'accepted', 'rejected').optional(),
    contentType: Joi.string().valid('photo', 'userMessage').optional()
  })),
  handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const { page = 1, limit = 20, status, contentType } = req.query;
    
    const filters = {
      ...(status && { reviewStatus: status as 'pending' | 'accepted' | 'rejected' }),
      ...(contentType && { contentType: contentType as 'photo' | 'userMessage' })
    };
    
    const result = await adminService.getContentReports(filters, { page: Number(page), limit: Number(limit) });
    
    return res.json(result);
  })
);

// Review a specific report
router.post('/content-reports/:reportId/review', 
  validateRequest(Joi.object({
    action: Joi.string().valid('accept', 'reject').required(),
    notes: Joi.string().optional().allow('')
  })),
  handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const { reportId } = req.params;
    const { action, notes } = req.body;
    const adminUser = req.user;
    
    const result = await adminService.reviewReport(reportId, adminUser, { action: action as 'accept' | 'reject', notes });
    
    return res.json(result);
  })
);

// User management endpoints

// Get all users with filtering
router.get('/users',
  validateQuery(Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(50).default(20),
    status: Joi.string().valid('active', 'disabled', 'deleted').optional(),
    role: Joi.string().valid('user', 'admin').optional(),
    search: Joi.string().optional()
  })),
  handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const { page = 1, limit = 20, status, role, search } = req.query;
    
    const filters = {
      ...(status && { status: status as 'active' | 'disabled' | 'deleted' }),
      ...(role && { role: role as 'user' | 'admin' }),
      ...(search && { search: search as string })
    };
    
    const result = await adminService.getUsers(filters, { page: Number(page), limit: Number(limit) });
    
    return res.json(result);
  })
);

// Update user status
router.put('/users/:userId/status',
  validateRequest(Joi.object({
    status: Joi.string().valid('active', 'disabled').required(),
    reason: Joi.string().optional().allow('')
  })),
  handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const { userId } = req.params;
    const { status, reason } = req.body;
    const adminUser = req.user;
    
    const result = await adminService.updateUserStatus(userId, adminUser, { status: status as 'active' | 'disabled', reason });
    
    return res.json(result);
  })
);

// Delete content (photos and messages)
router.delete('/content/:contentType/:contentId',
  validateRequest(Joi.object({
    reason: Joi.string().optional().allow('')
  })),
  handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const { contentType, contentId } = req.params;
    const { reason } = req.body;
    const adminUser = req.user;
    
    const result = await adminService.deleteContent(
      contentType as 'photo' | 'userMessage',
      contentId,
      adminUser,
      { reason }
    );
    
    return res.json(result);
  })
);

// Get admin activity log
router.get('/activity',
  validateQuery(Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(50).default(20),
    adminId: Joi.string().optional(),
    action: Joi.string().optional()
  })),
  handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const { page = 1, limit = 20, adminId, action } = req.query;
    
    const filters = {
      ...(adminId && { adminId: adminId as string }),
      ...(action && { action: action as string })
    };
    
    const result = await adminService.getAdminActivity(filters, { page: Number(page), limit: Number(limit) });
    
    return res.json(result);
  })
);

export { router as adminRouter };