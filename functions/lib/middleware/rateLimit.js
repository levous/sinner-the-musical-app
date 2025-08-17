"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.userBasedRateLimit = exports.uploadRateLimit = exports.generalRateLimit = void 0;
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
// Helper function to extract IP from Firebase Functions request
const getClientIP = (req) => {
    var _a, _b, _c, _d;
    // Try various headers that Firebase Functions might use
    return req.ip ||
        ((_a = req.connection) === null || _a === void 0 ? void 0 : _a.remoteAddress) ||
        ((_b = req.socket) === null || _b === void 0 ? void 0 : _b.remoteAddress) ||
        ((_d = (_c = req.headers['x-forwarded-for']) === null || _c === void 0 ? void 0 : _c.split(',')[0]) === null || _d === void 0 ? void 0 : _d.trim()) ||
        req.headers['x-real-ip'] ||
        req.headers['cf-connecting-ip'] ||
        'unknown';
};
exports.generalRateLimit = (0, express_rate_limit_1.default)({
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
exports.uploadRateLimit = (0, express_rate_limit_1.default)({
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
const userBasedRateLimit = (max, windowMs) => {
    return (0, express_rate_limit_1.default)({
        windowMs,
        max,
        keyGenerator: (req) => {
            var _a;
            // For authenticated users, use their UID instead of IP
            return ((_a = req.user) === null || _a === void 0 ? void 0 : _a.uid) || getClientIP(req);
        },
        // Skip rate limiting if neither user nor IP can be determined
        skip: (req) => {
            const user = req.user;
            const ip = getClientIP(req);
            return !(user === null || user === void 0 ? void 0 : user.uid) && ip === 'unknown';
        },
    });
};
exports.userBasedRateLimit = userBasedRateLimit;
//# sourceMappingURL=rateLimit.js.map