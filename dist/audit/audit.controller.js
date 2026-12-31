"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuditController = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const auditlog_schema_1 = require("./schemas/auditlog.schema");
const request_context_1 = require("../auth/request-context");
let AuditController = class AuditController {
    model;
    constructor(model) {
        this.model = model;
    }
    async create(createDto, req) {
        const payload = { ...createDto };
        if (!payload.userId && req?.user?.userId && mongoose_2.Types.ObjectId.isValid(req.user.userId)) {
            payload.userId = new mongoose_2.Types.ObjectId(req.user.userId);
        }
        const created = new this.model(payload);
        return await created.save();
    }
    async findAll(req, crossBorderOnly, limit) {
        const role = (0, request_context_1.normalizeRole)(req?.user?.role);
        if (!(0, request_context_1.isAdminRole)(role) && role !== 'auditor') {
            throw new common_1.ForbiddenException('Only administrators and auditors can inspect audit logs.');
        }
        const filter = {};
        if (crossBorderOnly === 'true') {
            filter.isCrossBorder = true;
        }
        const max = Math.min(500, Math.max(10, Number(limit) || 150));
        return await this.model.find(filter).sort({ createdAt: -1 }).limit(max).exec();
    }
    async findOne(id, req) {
        const role = (0, request_context_1.normalizeRole)(req?.user?.role);
        if (!(0, request_context_1.isAdminRole)(role) && role !== 'auditor') {
            throw new common_1.ForbiddenException('Access denied.');
        }
        return await this.model.findById(id).exec();
    }
    async update(_id, _updateDto) {
        throw new common_1.ForbiddenException('Audit logs are immutable and cannot be modified.');
    }
    async remove(id, req) {
        if (!(0, request_context_1.isSuperAdminRole)(req?.user?.role)) {
            throw new common_1.ForbiddenException('Audit logs are immutable.');
        }
        return await this.model.findByIdAndDelete(id).exec();
    }
};
exports.AuditController = AuditController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AuditController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('crossBorderOnly')),
    __param(2, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], AuditController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AuditController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AuditController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AuditController.prototype, "remove", null);
exports.AuditController = AuditController = __decorate([
    (0, common_1.Controller)('api/v1/audit'),
    __param(0, (0, mongoose_1.InjectModel)(auditlog_schema_1.AuditLog.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], AuditController);
//# sourceMappingURL=audit.controller.js.map