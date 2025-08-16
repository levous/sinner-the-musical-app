import rateLimit from 'express-rate-limit';

export const generalRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
});

export const uploadRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // limit each IP to 10 requests per windowMs
});

export const userBasedRateLimit = (max: number, windowMs: number) => {
  return rateLimit({
    windowMs,
    max,
    keyGenerator: (req) => {
      return (req as any).user.uid;
    },
  });
};
