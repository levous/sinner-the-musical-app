"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const validation_1 = require("../utils/validation");
const errorHandler_1 = require("../utils/errorHandler");
const rateLimit_1 = require("../middleware/rateLimit");
const services_1 = require("../services");
const router = (0, express_1.Router)();
// Create new message
router.post('/', rateLimit_1.generalRateLimit, auth_1.authenticateUser, (0, validation_1.validateRequest)(validation_1.messageCreateSchema), (0, errorHandler_1.handleAsync)(async (req, res) => {
    const { content } = req.body;
    const result = await services_1.messageService.createMessage(req.user, {
        content
    });
    res.status(201).json(result);
}));
// Get all messages with pagination
router.get('/', rateLimit_1.generalRateLimit, auth_1.authenticateUser, (0, validation_1.validateQuery)(validation_1.paginationSchema), (0, errorHandler_1.handleAsync)(async (req, res) => {
    const { page, limit } = req.query;
    const result = await services_1.messageService.getAllMessages(req.user, {
        page: page ? parseInt(page) : undefined,
        limit: limit ? parseInt(limit) : undefined
    });
    res.json(result);
}));
// Get specific message with replies
router.get('/:messageId', rateLimit_1.generalRateLimit, auth_1.authenticateUser, (0, validation_1.validateParams)(validation_1.messageIdSchema), (0, errorHandler_1.handleAsync)(async (req, res) => {
    const { messageId } = req.params;
    const ignoreContentFlags = req.query['ignore-content-flags'] == 'true';
    const showDeleted = req.query['show-deleted'] == 'true';
    console.log('route get message');
    const result = await services_1.messageService.getMessageById(messageId, req.user, !ignoreContentFlags, showDeleted);
    res.json(result);
}));
// Update message (author only)
router.put('/:messageId', rateLimit_1.generalRateLimit, auth_1.authenticateUser, (0, validation_1.validateParams)(validation_1.messageIdSchema), (0, validation_1.validateRequest)(validation_1.messageUpdateSchema), (0, errorHandler_1.handleAsync)(async (req, res) => {
    const { messageId } = req.params;
    const { content } = req.body;
    const result = await services_1.messageService.updateMessage(messageId, req.user, {
        content
    });
    res.json(result);
}));
// Delete message (author only)
router.delete('/:messageId', rateLimit_1.generalRateLimit, auth_1.authenticateUser, (0, validation_1.validateParams)(validation_1.messageIdSchema), (0, errorHandler_1.handleAsync)(async (req, res) => {
    const { messageId } = req.params;
    const result = await services_1.messageService.deleteMessage(messageId, req.user);
    res.json(result);
}));
// Reply to message
router.post('/:messageId/reply', rateLimit_1.generalRateLimit, auth_1.authenticateUser, (0, validation_1.validateParams)(validation_1.messageIdSchema), (0, validation_1.validateRequest)(validation_1.messageReplySchema), (0, errorHandler_1.handleAsync)(async (req, res) => {
    const { messageId } = req.params;
    const { content } = req.body;
    const result = await services_1.messageService.replyToMessage(messageId, req.user, {
        content
    });
    res.status(201).json(result);
}));
// Report message
router.post('/:messageId/report', rateLimit_1.generalRateLimit, auth_1.authenticateUser, 
// validateParams(messageIdSchema),
// validateRequest(reportSchema),
(0, errorHandler_1.handleAsync)(async (req, res) => {
    console.log('Received report request for message:', req.params.messageId);
    console.log('Request auth user:', req.user);
    console.log('Request params:', req.body);
    const { messageId } = req.params;
    const { reason, notes, parentId } = req.body;
    const result = await services_1.messageService.reportMessage(messageId, parentId, req.user, reason, notes || '');
    res.json(result);
}));
exports.default = router;
//# sourceMappingURL=messages.js.map