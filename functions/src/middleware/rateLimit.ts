import rateLimit from 'express-rate-limit';

// Helper function to extract IP from Firebase Functions request
const getClientIP = (req: any): string => {
  // Try various headers that Firebase Functions might use
  return req.ip || 
         req.connection?.remoteAddress || 
         req.socket?.remoteAddress ||
         req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
         req.headers['x-real-ip'] ||
         req.headers['cf-connecting-ip'] ||
         'unknown';
};

export const generalRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  keyGenerator: (req) => {
    return getClientIP(req);
  },
  // Skip rate limiting if IP cannot be determined
  skip: (req) => {
    const ip = getClientIP(req);
    return ip === 'unknown';
  },
});

export const uploadRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // limit each IP to 10 requests per windowMs
  keyGenerator: (req) => {
    return getClientIP(req);
  },
  // Skip rate limiting if IP cannot be determined
  skip: (req) => {
    const ip = getClientIP(req);
    return ip === 'unknown';
  },
});

export const userBasedRateLimit = (max: number, windowMs: number) => {
  return rateLimit({
    windowMs,
    max,
    keyGenerator: (req) => {
      // For authenticated users, use their UID instead of IP
      return (req as any).user?.uid || getClientIP(req);
    },
    // Skip rate limiting if neither user nor IP can be determined
    skip: (req) => {
      const user = (req as any).user;
      const ip = getClientIP(req);
      return !user?.uid && ip === 'unknown';
    },
  });
};
