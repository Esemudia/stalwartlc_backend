"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getJwtSecret = getJwtSecret;
const path = require("path");
const dotenv = require("dotenv");
dotenv.config();
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
function getJwtSecret() {
    return (process.env.JWT_SECRET || 'super-secret-key-change-in-production').trim();
}
//# sourceMappingURL=jwt.config.js.map