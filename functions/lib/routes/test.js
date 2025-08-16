"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.testRouter = void 0;
const express_1 = require("express");
console.log('Loading test.ts');
const router = (0, express_1.Router)();
router.get('/', (req, res) => {
    res.json({
        message: 'Test route is working!',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development'
    });
});
exports.testRouter = router;
//# sourceMappingURL=test.js.map