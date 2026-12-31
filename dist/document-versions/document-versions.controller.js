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
exports.DocumentVersionsController = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const documentversion_schema_1 = require("./schemas/documentversion.schema");
let DocumentVersionsController = class DocumentVersionsController {
    model;
    constructor(model) {
        this.model = model;
    }
    assertAdmin(role) {
        const normalized = (role || '').toLowerCase().trim();
        const isAdmin = ['super_admin', 'superadmin', 'admin', 'managing_partner', 'exec_secretary'].includes(normalized);
        if (!isAdmin) {
            throw new common_1.ForbiddenException('Direct alterations to document versions are disabled. Submit a document alteration request for admin approval.');
        }
    }
    async create(createDto, headerRole) {
        this.assertAdmin(headerRole);
        const created = new this.model(createDto);
        return await created.save();
    }
    async findAll() {
        return await this.model.find().exec();
    }
    async findOne(id) {
        return await this.model.findById(id).exec();
    }
    async update(id, updateDto, headerRole) {
        this.assertAdmin(headerRole);
        return await this.model.findByIdAndUpdate(id, updateDto, { new: true }).exec();
    }
    async remove(id, headerRole) {
        this.assertAdmin(headerRole);
        return await this.model.findByIdAndDelete(id).exec();
    }
};
exports.DocumentVersionsController = DocumentVersionsController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Headers)('x-user-role')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], DocumentVersionsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], DocumentVersionsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], DocumentVersionsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Headers)('x-user-role')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String]),
    __metadata("design:returntype", Promise)
], DocumentVersionsController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('x-user-role')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], DocumentVersionsController.prototype, "remove", null);
exports.DocumentVersionsController = DocumentVersionsController = __decorate([
    (0, common_1.Controller)('api/v1/document-versions'),
    __param(0, (0, mongoose_1.InjectModel)(documentversion_schema_1.DocumentVersion.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], DocumentVersionsController);
//# sourceMappingURL=document-versions.controller.js.map