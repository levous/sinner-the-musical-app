"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.convertTimestamps = void 0;
const convertTimestamps = (obj) => {
    if (obj == null || typeof obj !== 'object')
        return obj;
    if (obj.toDate instanceof Function) {
        // Firestore Timestamp
        return obj.toDate().toISOString();
    }
    if (Array.isArray(obj)) {
        return obj.map(exports.convertTimestamps);
    }
    const newObj = {};
    for (const key in obj) {
        newObj[key] = (0, exports.convertTimestamps)(obj[key]);
    }
    return newObj;
};
exports.convertTimestamps = convertTimestamps;
//# sourceMappingURL=firebaseUtils.js.map