"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notFoundHandler = exports.errorHandler = exports.AuthorizationError = exports.NotFoundError = exports.handleAsync = void 0;
const handleAsync = (fn) => {
    return (req, res, next) => {
        fn(req, res, next).catch(next);
    };
};
exports.handleAsync = handleAsync;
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
    const status = err.status || 500;
    const message = err.message || 'Something went wrong';
    res.status(status).json({ error: message });
};
exports.errorHandler = errorHandler;
const notFoundHandler = (req, res, next) => {
    res.status(404).json({ error: 'Not Found', path: req.originalUrl });
};
exports.notFoundHandler = notFoundHandler;
//# sourceMappingURL=errorHandler.js.map