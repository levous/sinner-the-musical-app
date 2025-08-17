"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.messageIdSchema = exports.messageReplySchema = exports.messageUpdateSchema = exports.messageCreateSchema = exports.reportSchema = exports.paginationSchema = exports.photoIdSchema = exports.photoUpdateSchema = exports.photoFileUploadSchema = exports.photoUploadSchema = exports.validateQuery = exports.validateParams = exports.validateRequest = void 0;
const Joi = __importStar(require("joi"));
const validateRequest = (schema) => {
    return (req, res, next) => {
        const { error } = schema.validate(req.body);
        if (error) {
            return res.status(400).json({ error: error.details[0].message });
        }
        return next();
    };
};
exports.validateRequest = validateRequest;
const validateParams = (schema) => {
    return (req, res, next) => {
        const { error } = schema.validate(req.params);
        if (error) {
            return res.status(400).json({ error: error.details[0].message });
        }
        return next();
    };
};
exports.validateParams = validateParams;
const validateQuery = (schema) => {
    return (req, res, next) => {
        const { error } = schema.validate(req.query);
        if (error) {
            return res.status(400).json({ error: error.details[0].message });
        }
        return next();
    };
};
exports.validateQuery = validateQuery;
exports.photoUploadSchema = Joi.object({
    caption: Joi.string().required(),
    imageURL: Joi.string().uri().required(),
    thumbnailURL: Joi.string().uri().required(),
    width: Joi.number().required(),
    height: Joi.number().required(),
    fileSize: Joi.number().required(),
});
exports.photoFileUploadSchema = Joi.object({
    caption: Joi.string().allow('').max(500),
});
exports.photoUpdateSchema = Joi.object({
    caption: Joi.string().required(),
});
exports.photoIdSchema = Joi.object({
    photoId: Joi.string().required(),
});
exports.paginationSchema = Joi.object({
    page: Joi.number().integer().min(1),
    limit: Joi.number().integer().min(1).max(50),
});
exports.reportSchema = Joi.object({
    reason: Joi.string().required(),
    notes: Joi.string(),
});
// Message validation schemas
exports.messageCreateSchema = Joi.object({
    content: Joi.string().trim().min(1).max(1000).required(),
});
exports.messageUpdateSchema = Joi.object({
    content: Joi.string().trim().min(1).max(1000).required(),
});
exports.messageReplySchema = Joi.object({
    content: Joi.string().trim().min(1).max(1000).required(),
});
exports.messageIdSchema = Joi.object({
    messageId: Joi.string().required(),
});
//# sourceMappingURL=validation.js.map