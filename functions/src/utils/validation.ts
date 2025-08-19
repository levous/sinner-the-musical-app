import { Request, Response, NextFunction } from 'express';
import * as Joi from 'joi';

export const validateRequest = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const { error } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }
    return next();
  };
};

export const validateParams = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const { error } = schema.validate(req.params);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }
    return next();
  };
};

export const validateQuery = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const { error } = schema.validate(req.query);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }
    return next();
  };
};

export const photoUploadSchema = Joi.object({
  caption: Joi.string().required(),
  imageURL: Joi.string().uri().required(),
  thumbnailURL: Joi.string().uri().required(),
  width: Joi.number().required(),
  height: Joi.number().required(),
  fileSize: Joi.number().required(),
});

export const photoFileUploadSchema = Joi.object({
  caption: Joi.string().allow('').max(500),
});

export const photoUpdateSchema = Joi.object({
  caption: Joi.string().required(),
});

export const photoIdSchema = Joi.object({
  photoId: Joi.string().required(),
});

export const paginationSchema = Joi.object({
  page: Joi.number().integer().min(1),
  limit: Joi.number().integer().min(1).max(50),
});

export const reportSchema = Joi.object({
  reason: Joi.string().required(),
  notes: Joi.string(),
});

// Message validation schemas
export const messageCreateSchema = Joi.object({
  content: Joi.string().trim().min(1).max(1000).required(),
});

export const messageUpdateSchema = Joi.object({
  content: Joi.string().trim().min(1).max(1000).required(),
});

export const messageReplySchema = Joi.object({
  content: Joi.string().trim().min(1).max(1000).required(),
});

export const messageIdSchema = Joi.object({
  messageId: Joi.string().required(),
});
