"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.userBasedRateLimit = exports.uploadRateLimit = exports.generalRateLimit = void 0;
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
exports.generalRateLimit = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
});
exports.uploadRateLimit = (0, express_rate_limit_1.default)({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 10, // limit each IP to 10 requests per windowMs
});
const userBasedRateLimit = (max, windowMs) => {
    return (0, express_rate_limit_1.default)({
        windowMs,
        max,
        keyGenerator: (req) => {
            return req.user.uid;
        },
    });
};
exports.userBasedRateLimit = userBasedRateLimit;
//# sourceMappingURL=rateLimit.js.map