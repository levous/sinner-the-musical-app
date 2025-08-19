import { Router, Response } from 'express';
import { authenticateUser, AuthenticatedRequest } from '../middleware/auth';
import { 
  validateRequest, 
  validateParams, 
  validateQuery,
  messageCreateSchema,
  messageUpdateSchema,
  messageReplySchema,
  messageIdSchema,
  paginationSchema,
  reportSchema
} from '../utils/validation';
import { handleAsync } from '../utils/errorHandler';
import { generalRateLimit, userBasedRateLimit } from '../middleware/rateLimit';
import { messageService } from '../services';

const router = Router();

// Create new message
router.post('/',
  generalRateLimit,
  authenticateUser,
  validateRequest(messageCreateSchema),
  handleAsync(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { content } = req.body;
    
    const result = await messageService.createMessage(req.user, {
      content
    });
    
    res.status(201).json(result);
  })
);

// Get all messages with pagination
router.get('/',
  generalRateLimit,
  authenticateUser,
  validateQuery(paginationSchema),
  handleAsync(async (req: AuthenticatedRequest, res: Response) => {
    const { page, limit } = req.query;
    
    const result = await messageService.getAllMessages(req.user, {
      page: page ? parseInt(page as string) : undefined,
      limit: limit ? parseInt(limit as string) : undefined
    });

    res.json(result);
  })
);

// Get specific message with replies
router.get('/:messageId',
  generalRateLimit,
  authenticateUser,
  validateParams(messageIdSchema),
  handleAsync(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { messageId } = req.params;
    const ignoreContentFlags = req.query['ignore-content-flags'] == 'true';   
    const showDeleted = req.query['show-deleted'] == 'true';   
    console.log('route get message');
    const result = await messageService.getMessageById(messageId, req.user, !ignoreContentFlags, showDeleted);
    
    res.json(result);
  })
);

// Update message (author only)
router.put('/:messageId',
  generalRateLimit,
  authenticateUser,
  validateParams(messageIdSchema),
  validateRequest(messageUpdateSchema),
  handleAsync(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { messageId } = req.params;
    const { content } = req.body;
    
    const result = await messageService.updateMessage(messageId, req.user, {
      content
    });
    
    res.json(result);
  })
);

// Delete message (author only)
router.delete('/:messageId',
  generalRateLimit,
  authenticateUser,
  validateParams(messageIdSchema),
  handleAsync(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { messageId } = req.params;
    
    const result = await messageService.deleteMessage(messageId, req.user);
    
    res.json(result);
  })
);

// Reply to message
router.post('/:messageId/reply',
  generalRateLimit,
  authenticateUser,
  validateParams(messageIdSchema),
  validateRequest(messageReplySchema),
  handleAsync(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { messageId } = req.params;
    const { content } = req.body;
    
    const result = await messageService.replyToMessage(messageId, req.user, {
      content
    });
    
    res.status(201).json(result);
  })
);

// Report message
router.post('/:messageId/report',
  generalRateLimit,
  authenticateUser,
  // validateParams(messageIdSchema),
  // validateRequest(reportSchema),
  handleAsync(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    console.log('Received report request for message:', req.params.messageId);
    console.log('Request auth user:', req.user);
    console.log('Request params:', req.body);
    const { messageId } = req.params;
    const { reason, notes, parentId } = req.body;
    
    const result = await messageService.reportMessage(messageId, parentId, req.user, reason, notes || '');
    
    res.json(result);
  })
);

export default router;