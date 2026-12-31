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
exports.GovernanceController = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const statutory_register_schema_1 = require("./schemas/statutory-register.schema");
const corporate_event_schema_1 = require("./schemas/corporate-event.schema");
const board_meeting_schema_1 = require("./schemas/board-meeting.schema");
const obligations_service_1 = require("../obligations/obligations.service");
const task_schema_1 = require("../tasks/schemas/task.schema");
const entity_schema_1 = require("../entities/schemas/entity.schema");
const request_context_1 = require("../auth/request-context");
let GovernanceController = class GovernanceController {
    registerModel;
    eventModel;
    meetingModel;
    taskModel;
    entityModel;
    obligationsService;
    constructor(registerModel, eventModel, meetingModel, taskModel, entityModel, obligationsService) {
        this.registerModel = registerModel;
        this.eventModel = eventModel;
        this.meetingModel = meetingModel;
        this.taskModel = taskModel;
        this.entityModel = entityModel;
        this.obligationsService = obligationsService;
    }
    async resolveClientId(entityId) {
        if (!mongoose_2.Types.ObjectId.isValid(entityId))
            return undefined;
        const ent = await this.entityModel.findById(entityId).select('clientId').exec();
        return ent?.clientId;
    }
    async listRegisters(req, entityId, clientId) {
        const authUser = req?.user;
        const role = (0, request_context_1.normalizeRole)(authUser?.role);
        if ((0, request_context_1.isExternalRole)(role))
            return [];
        const filter = {};
        if ((0, request_context_1.isClientRole)(role) && authUser?.clientId) {
            filter.clientId = new mongoose_2.Types.ObjectId(authUser.clientId);
        }
        else if (clientId && mongoose_2.Types.ObjectId.isValid(clientId)) {
            filter.clientId = new mongoose_2.Types.ObjectId(clientId);
        }
        if (entityId && mongoose_2.Types.ObjectId.isValid(entityId)) {
            filter.entityId = new mongoose_2.Types.ObjectId(entityId);
        }
        return this.registerModel.find(filter).populate('entityId', 'name rcNumber').exec();
    }
    async addRegisterEntry(body, req) {
        const role = (0, request_context_1.normalizeRole)(req?.user?.role);
        if ((0, request_context_1.isClientRole)(role) || (0, request_context_1.isExternalRole)(role) || role === 'auditor') {
            throw new common_1.ForbiddenException('Only firm counsel or administrators can update statutory registers.');
        }
        const entityObjId = new mongoose_2.Types.ObjectId(body.entityId);
        const clientId = await this.resolveClientId(body.entityId);
        let reg = await this.registerModel
            .findOne({ entityId: entityObjId, registerType: body.registerType })
            .exec();
        if (!reg) {
            reg = await this.registerModel.create({
                entityId: entityObjId,
                clientId,
                registerType: body.registerType,
                entries: [],
            });
        }
        reg.entries.push({ ...body.entry, status: body.entry?.status || 'active' });
        return reg.save();
    }
    async listEvents(req, entityId, clientId) {
        const authUser = req?.user;
        const role = (0, request_context_1.normalizeRole)(authUser?.role);
        if ((0, request_context_1.isExternalRole)(role))
            return [];
        const filter = {};
        if ((0, request_context_1.isClientRole)(role) && authUser?.clientId) {
            filter.clientId = new mongoose_2.Types.ObjectId(authUser.clientId);
        }
        else if (clientId && mongoose_2.Types.ObjectId.isValid(clientId)) {
            filter.clientId = new mongoose_2.Types.ObjectId(clientId);
        }
        if (entityId && mongoose_2.Types.ObjectId.isValid(entityId)) {
            filter.entityId = new mongoose_2.Types.ObjectId(entityId);
        }
        return this.eventModel.find(filter).populate('entityId', 'name').sort({ effectiveDate: -1 }).exec();
    }
    async createEvent(dto, req) {
        const role = (0, request_context_1.normalizeRole)(req?.user?.role);
        if ((0, request_context_1.isClientRole)(role) || (0, request_context_1.isExternalRole)(role) || role === 'auditor') {
            throw new common_1.ForbiddenException('Only firm counsel or administrators can record corporate events.');
        }
        const clientId = await this.resolveClientId(dto.entityId);
        return this.eventModel.create({
            ...dto,
            entityId: new mongoose_2.Types.ObjectId(dto.entityId),
            clientId,
            effectiveDate: new Date(dto.effectiveDate),
        });
    }
    async verifyEvent(id, req) {
        const role = (0, request_context_1.normalizeRole)(req?.user?.role);
        if ((0, request_context_1.isClientRole)(role) || (0, request_context_1.isExternalRole)(role) || role === 'auditor') {
            throw new common_1.ForbiddenException('Only firm counsel or administrators can verify corporate events.');
        }
        const ev = await this.eventModel.findById(id).exec();
        if (!ev)
            throw new common_1.NotFoundException('Corporate event not found.');
        if (ev.verified)
            return ev;
        const filingDeadline = new Date(ev.effectiveDate.getTime() + 14 * 24 * 60 * 60 * 1000);
        const obligation = await this.obligationsService.createObligation({
            entityId: String(ev.entityId),
            clientId: ev.clientId ? String(ev.clientId) : undefined,
            sourceType: 'statute',
            sourceId: ev._id,
            title: `Statutory Filing: ${ev.title} (${ev.eventType})`,
            description: `Auto-generated from verified corporate event on ${ev.effectiveDate.toDateString()}.`,
            legalDeadline: filingDeadline,
            ownerId: mongoose_2.Types.ObjectId.isValid(req?.user?.userId) ? req.user.userId : undefined,
        });
        const task = await this.taskModel.create({
            title: `File ${ev.eventType}: ${ev.title}`,
            description: `Statutory filing generated upon verification of corporate event.`,
            dueDate: filingDeadline,
            priority: 'high',
            status: 'pending',
            assignedTo: mongoose_2.Types.ObjectId.isValid(req?.user?.userId) ? new mongoose_2.Types.ObjectId(req.user.userId) : undefined,
        });
        ev.verified = true;
        ev.verifiedAt = new Date();
        if (mongoose_2.Types.ObjectId.isValid(req?.user?.userId)) {
            ev.verifiedBy = new mongoose_2.Types.ObjectId(req.user.userId);
        }
        ev.generatedObligationIds.push(obligation._id);
        ev.generatedTaskIds.push(task._id);
        return ev.save();
    }
    async listMeetings(req, entityId, clientId) {
        const authUser = req?.user;
        const role = (0, request_context_1.normalizeRole)(authUser?.role);
        if ((0, request_context_1.isExternalRole)(role))
            return [];
        const filter = {};
        if ((0, request_context_1.isClientRole)(role) && authUser?.clientId) {
            filter.clientId = new mongoose_2.Types.ObjectId(authUser.clientId);
        }
        else if (clientId && mongoose_2.Types.ObjectId.isValid(clientId)) {
            filter.clientId = new mongoose_2.Types.ObjectId(clientId);
        }
        if (entityId && mongoose_2.Types.ObjectId.isValid(entityId)) {
            filter.entityId = new mongoose_2.Types.ObjectId(entityId);
        }
        return this.meetingModel.find(filter).populate('entityId', 'name').sort({ scheduledDate: -1 }).exec();
    }
    async createMeeting(dto, req) {
        const role = (0, request_context_1.normalizeRole)(req?.user?.role);
        if ((0, request_context_1.isClientRole)(role) || (0, request_context_1.isExternalRole)(role) || role === 'auditor') {
            throw new common_1.ForbiddenException('Only firm counsel or administrators can schedule board meetings.');
        }
        const clientId = await this.resolveClientId(dto.entityId);
        const attendees = Array.isArray(dto.attendees) ? dto.attendees : [];
        const presentCount = attendees.filter((a) => a.present).length;
        const quorumRequired = Number(dto.quorumRequired) || 2;
        return this.meetingModel.create({
            ...dto,
            entityId: new mongoose_2.Types.ObjectId(dto.entityId),
            clientId,
            scheduledDate: new Date(dto.scheduledDate),
            noticeDate: dto.noticeDate ? new Date(dto.noticeDate) : new Date(),
            quorumRequired,
            quorumMet: presentCount >= quorumRequired,
        });
    }
    async updateMeeting(id, dto, req) {
        const role = (0, request_context_1.normalizeRole)(req?.user?.role);
        if ((0, request_context_1.isClientRole)(role) || (0, request_context_1.isExternalRole)(role) || role === 'auditor') {
            throw new common_1.ForbiddenException('Only firm counsel or administrators can update board meetings.');
        }
        const meeting = await this.meetingModel.findById(id).exec();
        if (!meeting)
            throw new common_1.NotFoundException('Board meeting not found.');
        if (meeting.minutesStatus === 'locked') {
            throw new common_1.ForbiddenException('Minutes are locked and cannot be modified.');
        }
        if (dto.minutesStatus === 'locked') {
            if (!(0, request_context_1.isAdminRole)(role)) {
                throw new common_1.ForbiddenException('Only Administrators or Company Secretaries can lock minutes.');
            }
            dto.lockedAt = new Date();
        }
        return this.meetingModel.findByIdAndUpdate(id, dto, { new: true }).exec();
    }
    async convertResolutionToTask(id, resIndex, req) {
        const role = (0, request_context_1.normalizeRole)(req?.user?.role);
        if ((0, request_context_1.isClientRole)(role) || (0, request_context_1.isExternalRole)(role) || role === 'auditor') {
            throw new common_1.ForbiddenException('Only firm counsel or administrators can assign resolution tasks.');
        }
        const meeting = await this.meetingModel.findById(id).exec();
        if (!meeting)
            throw new common_1.NotFoundException('Board meeting not found.');
        const idx = Number(resIndex);
        const res = meeting.resolutions[idx];
        if (!res)
            throw new common_1.NotFoundException('Resolution not found.');
        const task = await this.taskModel.create({
            title: `Board Resolution: ${res.title}`,
            description: `Action item from ${meeting.title} (${new Date(meeting.scheduledDate).toDateString()}).`,
            dueDate: res.dueDate || new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
            priority: 'high',
            status: 'pending',
            assignedTo: res.assignedToId && mongoose_2.Types.ObjectId.isValid(res.assignedToId)
                ? new mongoose_2.Types.ObjectId(res.assignedToId)
                : mongoose_2.Types.ObjectId.isValid(req?.user?.userId)
                    ? new mongoose_2.Types.ObjectId(req.user.userId)
                    : undefined,
        });
        res.generatedTaskId = String(task._id);
        res.status = 'assigned';
        await meeting.save();
        return { meeting, task };
    }
};
exports.GovernanceController = GovernanceController;
__decorate([
    (0, common_1.Get)('registers'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('entityId')),
    __param(2, (0, common_1.Query)('clientId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], GovernanceController.prototype, "listRegisters", null);
__decorate([
    (0, common_1.Post)('registers/entry'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], GovernanceController.prototype, "addRegisterEntry", null);
__decorate([
    (0, common_1.Get)('events'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('entityId')),
    __param(2, (0, common_1.Query)('clientId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], GovernanceController.prototype, "listEvents", null);
__decorate([
    (0, common_1.Post)('events'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], GovernanceController.prototype, "createEvent", null);
__decorate([
    (0, common_1.Post)('events/:id/verify'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], GovernanceController.prototype, "verifyEvent", null);
__decorate([
    (0, common_1.Get)('meetings'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('entityId')),
    __param(2, (0, common_1.Query)('clientId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], GovernanceController.prototype, "listMeetings", null);
__decorate([
    (0, common_1.Post)('meetings'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], GovernanceController.prototype, "createMeeting", null);
__decorate([
    (0, common_1.Patch)('meetings/:id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], GovernanceController.prototype, "updateMeeting", null);
__decorate([
    (0, common_1.Post)('meetings/:id/resolutions/:resIndex/convert-task'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Param)('resIndex')),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], GovernanceController.prototype, "convertResolutionToTask", null);
exports.GovernanceController = GovernanceController = __decorate([
    (0, common_1.Controller)('api/v1/governance'),
    __param(0, (0, mongoose_1.InjectModel)(statutory_register_schema_1.StatutoryRegister.name)),
    __param(1, (0, mongoose_1.InjectModel)(corporate_event_schema_1.CorporateEvent.name)),
    __param(2, (0, mongoose_1.InjectModel)(board_meeting_schema_1.BoardMeeting.name)),
    __param(3, (0, mongoose_1.InjectModel)(task_schema_1.Task.name)),
    __param(4, (0, mongoose_1.InjectModel)(entity_schema_1.Entity.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        obligations_service_1.ObligationsService])
], GovernanceController);
//# sourceMappingURL=governance.controller.js.map