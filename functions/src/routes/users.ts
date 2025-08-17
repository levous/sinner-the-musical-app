import { Router, Request, Response } from 'express';
import { authenticateUser, AuthenticatedRequest } from '../middleware/auth';
import { userService } from '../services';
import { handleAsync } from '../utils/errorHandler';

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

// Get public user profile
router.get('/:userId', 
  handleAsync(async (req: Request, res: Response) => {
    const { userId } = req.params;
    const user = await userService.getPublicProfile(userId);
    res.json(user);
  })
);

export const usersRouter = router;