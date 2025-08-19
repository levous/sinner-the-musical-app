"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notFoundHandler = exports.errorHandler = exports.AuthorizationError = exports.NotFoundError = exports.handleAsync = void 0;
const types_1 = require("../services/types");
const handleAsync = (fn) => {
    return (req, res, next) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};
exports.handleAsync = handleAsync;
// Legacy error functions (deprecated - use service errors instead)
const NotFoundError = (message) => {
    const error = new Error(message);
    error.status = 404;
    return error;
};
exports.NotFoundError = NotFoundError;
const AuthorizationError = (message) => {
    const error = new Error(message);
    error.status = 403;
    return error;
};
exports.AuthorizationError = AuthorizationError;
const errorHandler = (err, req, res, next) => {
    // Handle service errors
    if (err instanceof types_1.ServiceError) {
        return res.status(err.statusCode).json({
            success: false,
            error: err.message
        });
    }
    // Handle validation errors
    if (err instanceof types_1.ValidationError) {
        return res.status(400).json({
            success: false,
            error: err.message
        });
    }
    // Handle not found errors
    if (err instanceof types_1.NotFoundError) {
        return res.status(404).json({
            success: false,
            error: err.message
        });
    }
    // Handle authorization errors
    if (err instanceof types_1.AuthorizationError) {
        return res.status(403).json({
            success: false,
            error: err.message
        });
    }
    // Handle legacy errors with status
    if (err.status) {
        return res.status(err.status).json({
            success: false,
            error: err.message || 'Something went wrong'
        });
    }
    // Default error handling
    console.error('Unhandled error:', err);
    return res.status(500).json({
        success: false,
        error: 'Internal server error'
    });
};
exports.errorHandler = errorHandler;
const notFoundHandler = (req, res, next) => {
    res.status(404).json({
        success: false,
        error: 'Not Found',
        path: req.originalUrl
    });
};
exports.notFoundHandler = notFoundHandler;
//# sourceMappingURL=errorHandler.js.map