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
exports.EntitiesController = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const entity_schema_1 = require("./schemas/entity.schema");
const entities_service_1 = require("./entities.service");
const request_context_1 = require("../auth/request-context");
let EntitiesController = class EntitiesController {
    entityModel;
    entitiesService;
    constructor(entityModel, entitiesService) {
        this.entityModel = entityModel;
        this.entitiesService = entitiesService;
    }
    async migrateDefaults(req) {
        if (!(0, request_context_1.isAdminRole)(req?.user?.role)) {
            throw new common_1.ForbiddenException('Only administrators can trigger entity migration.');
        }
        return this.entitiesService.migrateDefaults();
    }
    async findAll(req, clientId) {
        const authUser = req?.user;
        const role = (0, request_context_1.normalizeRole)(authUser?.role);
        if ((0, request_context_1.isExternalRole)(role)) {
            return [];
        }
        const filter = {};
        if ((0, request_context_1.isClientRole)(role) && authUser?.clientId) {
            filter.clientId = new mongoose_2.Types.ObjectId(authUser.clientId);
        }
        else if (clientId && mongoose_2.Types.ObjectId.isValid(clientId)) {
            filter.clientId = new mongoose_2.Types.ObjectId(clientId);
        }
        return this.entityModel.find(filter).sort({ isPrimary: -1, createdAt: -1 }).exec();
    }
    async findOne(id, req) {
        const entity = await this.entityModel.findById(id).exec();
        if (!entity)
            throw new common_1.NotFoundException('Entity not found.');
        const authUser = req?.user;
        const role = (0, request_context_1.normalizeRole)(authUser?.role);
        if ((0, request_context_1.isExternalRole)(role)) {
            throw new common_1.ForbiddenException('External partners cannot view corporate entity profiles.');
        }
        if ((0, request_context_1.isClientRole)(role) && authUser?.clientId && String(entity.clientId) !== authUser.clientId) {
            throw new common_1.ForbiddenException('You can only access entities belonging to your organisation.');
        }
        return entity;
    }
    async create(dto, req) {
        const role = (0, request_context_1.normalizeRole)(req?.user?.role);
        if ((0, request_context_1.isClientRole)(role) || (0, request_context_1.isExternalRole)(role) || role === 'auditor') {
            throw new common_1.ForbiddenException('Only firm counsel or administrators can create entities.');
        }
        const payload = { ...dto };
        if (payload.clientId && mongoose_2.Types.ObjectId.isValid(payload.clientId)) {
            payload.clientId = new mongoose_2.Types.ObjectId(payload.clientId);
        }
        if (req?.user?.userId && mongoose_2.Types.ObjectId.isValid(req.user.userId)) {
            payload.createdBy = new mongoose_2.Types.ObjectId(req.user.userId);
        }
        const created = new this.entityModel(payload);
        return created.save();
    }
    async update(id, dto, req) {
        const role = (0, request_context_1.normalizeRole)(req?.user?.role);
        if ((0, request_context_1.isClientRole)(role) || (0, request_context_1.isExternalRole)(role) || role === 'auditor') {
            throw new common_1.ForbiddenException('Only firm counsel or administrators can update entities.');
        }
        const updated = await this.entityModel.findByIdAndUpdate(id, dto, { new: true }).exec();
        if (!updated)
            throw new common_1.NotFoundException('Entity not found.');
        return updated;
    }
    async remove(id, req) {
        if (!(0, request_context_1.isSuperAdminRole)(req?.user?.role)) {
            throw new common_1.ForbiddenException('Only Super Administrators can delete entities.');
        }
        return this.entityModel.findByIdAndDelete(id).exec();
    }
};
exports.EntitiesController = EntitiesController;
__decorate([
    (0, common_1.Post)('migrate-defaults'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], EntitiesController.prototype, "migrateDefaults", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('clientId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], EntitiesController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], EntitiesController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], EntitiesController.prototype, "create", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], EntitiesController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], EntitiesController.prototype, "remove", null);
exports.EntitiesController = EntitiesController = __decorate([
    (0, common_1.Controller)('api/v1/entities'),
    __param(0, (0, mongoose_1.InjectModel)(entity_schema_1.Entity.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        entities_service_1.EntitiesService])
], EntitiesController);
//# sourceMappingURL=entities.controller.js.map