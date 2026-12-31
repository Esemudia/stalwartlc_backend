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
exports.WorkstreamsController = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const workstream_schema_1 = require("./schemas/workstream.schema");
const matter_schema_1 = require("../matters/schemas/matter.schema");
const request_context_1 = require("../auth/request-context");
let WorkstreamsController = class WorkstreamsController {
    workstreamModel;
    matterModel;
    constructor(workstreamModel, matterModel) {
        this.workstreamModel = workstreamModel;
        this.matterModel = matterModel;
    }
    async findAll(req, engagementId) {
        const authUser = req?.user;
        const role = (0, request_context_1.normalizeRole)(authUser?.role);
        const filter = {};
        if (engagementId && mongoose_2.Types.ObjectId.isValid(engagementId)) {
            filter.engagementId = new mongoose_2.Types.ObjectId(engagementId);
        }
        if ((0, request_context_1.isExternalRole)(role)) {
            if (!authUser?.organisationId || !mongoose_2.Types.ObjectId.isValid(authUser.organisationId)) {
                return [];
            }
            filter.organisationId = new mongoose_2.Types.ObjectId(authUser.organisationId);
        }
        else if ((0, request_context_1.isClientRole)(role)) {
            const clientMatters = await this.matterModel
                .find({ clientId: new mongoose_2.Types.ObjectId(authUser.clientId) })
                .select('_id')
                .exec();
            filter.engagementId = { $in: clientMatters.map((m) => m._id) };
            filter.publicationState = 'client_published';
        }
        return this.workstreamModel
            .find(filter)
            .populate('organisationId', 'name jurisdiction')
            .populate('engagementId', 'matterNumber title')
            .sort({ createdAt: -1 })
            .exec();
    }
    async create(dto, req) {
        const role = (0, request_context_1.normalizeRole)(req?.user?.role);
        if ((0, request_context_1.isClientRole)(role) || (0, request_context_1.isExternalRole)(role) || role === 'auditor') {
            throw new common_1.ForbiddenException('Only Lead Counsel or Administrators can create workstreams.');
        }
        return this.workstreamModel.create({
            ...dto,
            engagementId: new mongoose_2.Types.ObjectId(dto.engagementId),
            organisationId: dto.organisationId && mongoose_2.Types.ObjectId.isValid(dto.organisationId)
                ? new mongoose_2.Types.ObjectId(dto.organisationId)
                : undefined,
        });
    }
    async update(id, dto, req) {
        const authUser = req?.user;
        const role = (0, request_context_1.normalizeRole)(authUser?.role);
        const existing = await this.workstreamModel.findById(id).exec();
        if (!existing)
            throw new common_1.NotFoundException('Workstream not found.');
        if ((0, request_context_1.isExternalRole)(role)) {
            if (String(existing.organisationId) !== String(authUser?.organisationId)) {
                throw new common_1.ForbiddenException('You can only update your own firm workstream.');
            }
            delete dto.publicationState;
            delete dto.organisationId;
        }
        else if ((0, request_context_1.isClientRole)(role) || role === 'auditor') {
            throw new common_1.ForbiddenException('Permission denied.');
        }
        return this.workstreamModel.findByIdAndUpdate(id, dto, { new: true }).exec();
    }
    async publishToClient(id, req) {
        const role = (0, request_context_1.normalizeRole)(req?.user?.role);
        if (!(0, request_context_1.isAdminRole)(role) && role !== 'lawyer') {
            throw new common_1.ForbiddenException('Only Lead Counsel or Administrators can publish to client.');
        }
        return this.workstreamModel
            .findByIdAndUpdate(id, { publicationState: 'client_published' }, { new: true })
            .exec();
    }
    async exportCloseout(matterId, req) {
        const role = (0, request_context_1.normalizeRole)(req?.user?.role);
        if (!(0, request_context_1.isAdminRole)(role) && role !== 'lawyer' && role !== 'auditor') {
            throw new common_1.ForbiddenException('Only Lead Counsel, Administrators, or Auditors can export mandate close-out.');
        }
        const matter = await this.matterModel.findById(matterId).exec();
        if (!matter)
            throw new common_1.NotFoundException('Engagement not found.');
        const workstreams = await this.workstreamModel
            .find({ engagementId: matter._id })
            .populate('organisationId', 'name jurisdiction status')
            .exec();
        return {
            generatedAt: new Date().toISOString(),
            matter: {
                id: matter._id,
                matterNumber: matter.matterNumber,
                title: matter.title,
                status: matter.status,
            },
            totalBudget: workstreams.reduce((s, w) => s + (Number(w.budgetAmount) || 0), 0),
            totalBilled: workstreams.reduce((s, w) => s + (Number(w.amountBilled) || 0), 0),
            workstreams,
        };
    }
};
exports.WorkstreamsController = WorkstreamsController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('engagementId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], WorkstreamsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], WorkstreamsController.prototype, "create", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], WorkstreamsController.prototype, "update", null);
__decorate([
    (0, common_1.Post)(':id/publish'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WorkstreamsController.prototype, "publishToClient", null);
__decorate([
    (0, common_1.Get)('closeout/:matterId'),
    __param(0, (0, common_1.Param)('matterId')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WorkstreamsController.prototype, "exportCloseout", null);
exports.WorkstreamsController = WorkstreamsController = __decorate([
    (0, common_1.Controller)('api/v1/workstreams'),
    __param(0, (0, mongoose_1.InjectModel)(workstream_schema_1.Workstream.name)),
    __param(1, (0, mongoose_1.InjectModel)(matter_schema_1.Matter.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model])
], WorkstreamsController);
//# sourceMappingURL=workstreams.controller.js.map