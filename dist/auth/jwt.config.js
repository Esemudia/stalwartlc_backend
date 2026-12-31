"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getJwtSecret = getJwtSecret;
require("dotenv/config");
function getJwtSecret() {
    return process.env.JWT_SECRET || 'super-secret-key-change-in-production';
}
//# sourceMappingURL=jwt.config.js.map