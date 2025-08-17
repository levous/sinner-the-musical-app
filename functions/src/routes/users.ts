import { Router, Request, Response } from 'express';
import { authenticateUser, AuthenticatedRequest } from '../middleware/auth';
import { validateQuery, paginationSchema } from '../utils/validation';
import { userService } from '../services';
import { handleAsync } from '../utils/errorHandler';
import { generalRateLimit } from '../middleware/rateLimit';

const router = Router();

// Get own profile
router.get('/profile', 
  authenticateUser, 
  handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const user = await userService.getUserProfile(req.user);
    res.json(user);
  })
);

// Update own profile
router.put('/profile', 
  authenticateUser, 
  handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const { displayName, isProfilePublic, allowPhotoDownload } = req.body;
    
    await userService.updateUserProfile(req.user, {
      displayName,
      isProfilePublic,
      allowPhotoDownload
    });
    
    res.json({ 
      success: true,
      message: 'Profile updated successfully' 
    });
  })
);

// Get all users with optional search
router.get('/',
  generalRateLimit,
  authenticateUser,
  validateQuery(paginationSchema),
  handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const { page, limit, q } = req.query;
    
    const result = await userService.getAllUsers({
      page: page ? parseInt(page as string) : undefined,
      limit: limit ? parseInt(limit as string) : undefined
    }, q as string);

    res.json(result);
  })
);

// Search users by query
router.get('/search',
  generalRateLimit,
  authenticateUser,
  validateQuery(paginationSchema),
  handleAsync(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { page, limit, q } = req.query;
    
    if (!q || typeof q !== 'string') {
      res.status(400).json({ 
        success: false, 
        message: 'Search query is required' 
      });
      return;
    }
    
    const result = await userService.searchUsers(q, {
      page: page ? parseInt(page as string) : undefined,
      limit: limit ? parseInt(limit as string) : undefined
    });

    res.json(result);
  })
);

// Get public user profile
router.get('/:userId', 
  handleAsync(async (req: Request, res: Response) => {
    const { userId } = req.params;
    const user = await userService.getPublicProfile(userId);
    res.json(user);
  })
);

export const usersRouter = router;