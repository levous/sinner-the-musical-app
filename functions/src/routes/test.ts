import { Router, Response } from 'express';
console.log('Loading test.ts');

const router = Router();

router.get('/', (req: any, res: Response) => {
  res.json({
    message: 'Test route is working!',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

export const testRouter = router;