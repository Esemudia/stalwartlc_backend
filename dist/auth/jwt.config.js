"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getJwtSecret = getJwtSecret;
require("dotenv/config");
function getJwtSecret() {
    return process.env.JWT_SECRET || '13bbad53a5b9b2d10fdeb0cbc6125785251d4f6151166c486b19ea3ef618815cca0a34dd75480bd9fab5c0db236c58c34418a79fe2e84babacb9342ab2447169';
}
//# sourceMappingURL=jwt.config.js.map