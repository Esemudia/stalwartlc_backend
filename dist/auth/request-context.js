"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizeRole = normalizeRole;
exports.isAdminRole = isAdminRole;
exports.isSuperAdminRole = isSuperAdminRole;
exports.isClientRole = isClientRole;
exports.isExternalRole = isExternalRole;
function normalizeRole(role) {
    const r = (role || '').toLowerCase().trim();
    if (r === 'superadmin')
        return 'super_admin';
    return r;
}
function isAdminRole(role) {
    const normalized = normalizeRole(role);
    return [
        'super_admin',
        'admin',
        'managing_partner',
        'exec_secretary',
    ].includes(normalized);
}
function isSuperAdminRole(role) {
    const normalized = normalizeRole(role);
    return ['super_admin', 'managing_partner'].includes(normalized);
}
function isClientRole(role) {
    const normalized = normalizeRole(role);
    return ['client', 'client_admin', 'director'].includes(normalized);
}
function isExternalRole(role) {
    const normalized = normalizeRole(role);
    return ['external_partner', 'external_adviser'].includes(normalized);
}
//# sourceMappingURL=request-context.js.map