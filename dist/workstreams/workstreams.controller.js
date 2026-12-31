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
const task_schema_1 = require("../tasks/schemas/task.schema");
const event_schema_1 = require("../events/schemas/event.schema");
const user_schema_1 = require("../users/schemas/user.schema");
const external_invitation_schema_1 = require("../external-organisations/schemas/external-invitation.schema");
const auditlog_schema_1 = require("../audit/schemas/auditlog.schema");
const request_context_1 = require("../auth/request-context");
let WorkstreamsController = class WorkstreamsController {
    workstreamModel;
    matterModel;
    taskModel;
    eventModel;
    userModel;
    inviteModel;
    auditLogModel;
    constructor(workstreamModel, matterModel, taskModel, eventModel, userModel, inviteModel, auditLogModel) {
        this.workstreamModel = workstreamModel;
        this.matterModel = matterModel;
        this.taskModel = taskModel;
        this.eventModel = eventModel;
        this.userModel = userModel;
        this.inviteModel = inviteModel;
        this.auditLogModel = auditLogModel;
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
            .populate('organisationId', 'name organisationType jurisdiction conflictCleared')
            .populate('engagementId', 'matterNumber title engagementMode')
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
    async addMilestone(id, body, req) {
        const ws = await this.workstreamModel.findById(id).exec();
        if (!ws)
            throw new common_1.NotFoundException('Workstream not found.');
        const role = (0, request_context_1.normalizeRole)(req?.user?.role);
        if ((0, request_context_1.isExternalRole)(role) && String(ws.organisationId) !== String(req?.user?.organisationId)) {
            throw new common_1.ForbiddenException('Permission denied.');
        }
        ws.milestones.push({
            title: body.title,
            dueDate: body.dueDate ? new Date(body.dueDate) : undefined,
            internalDueDate: body.internalDueDate ? new Date(body.internalDueDate) : undefined,
            status: body.status || 'pending',
            deliverableSummary: body.deliverableSummary,
        });
        return ws.save();
    }
    async updateMilestone(id, idx, body, req) {
        const ws = await this.workstreamModel.findById(id).exec();
        if (!ws)
            throw new common_1.NotFoundException('Workstream not found.');
        const role = (0, request_context_1.normalizeRole)(req?.user?.role);
        if ((0, request_context_1.isExternalRole)(role) && String(ws.organisationId) !== String(req?.user?.organisationId)) {
            throw new common_1.ForbiddenException('Permission denied.');
        }
        const m = ws.milestones[Number(idx)];
        if (!m)
            throw new common_1.NotFoundException('Milestone not found.');
        if (body.status)
            m.status = body.status;
        if (body.acceptanceMet !== undefined)
            m.acceptanceMet = Boolean(body.acceptanceMet);
        if (body.deliverableSummary !== undefined)
            m.deliverableSummary = body.deliverableSummary;
        return ws.save();
    }
    async updateFees(id, body, req) {
        const ws = await this.workstreamModel.findById(id).exec();
        if (!ws)
            throw new common_1.NotFoundException('Workstream not found.');
        const role = (0, request_context_1.normalizeRole)(req?.user?.role);
        if ((0, request_context_1.isExternalRole)(role) && String(ws.organisationId) !== String(req?.user?.organisationId)) {
            throw new common_1.ForbiddenException('External firms can only update their own fee ledger.');
        }
        if ((0, request_context_1.isClientRole)(role) || role === 'auditor') {
            throw new common_1.ForbiddenException('Permission denied.');
        }
        if (body.feeModel)
            ws.feeModel = body.feeModel;
        if (body.currency)
            ws.currency = body.currency;
        if (body.budgetAmount !== undefined)
            ws.budgetAmount = Number(body.budgetAmount) || 0;
        if (body.retainerAmount !== undefined)
            ws.retainerAmount = Number(body.retainerAmount) || 0;
        if (body.disbursements !== undefined)
            ws.disbursements = Number(body.disbursements) || 0;
        if (body.accruedAmount !== undefined)
            ws.accruedAmount = Number(body.accruedAmount) || 0;
        if (body.amountBilled !== undefined)
            ws.amountBilled = Number(body.amountBilled) || 0;
        if (body.paidAmount !== undefined)
            ws.paidAmount = Number(body.paidAmount) || 0;
        if (body.timesheetHours !== undefined)
            ws.timesheetHours = Number(body.timesheetHours) || 0;
        if (body.feeApprovalStatus && ((0, request_context_1.isAdminRole)(role) || role === 'lawyer')) {
            ws.feeApprovalStatus = body.feeApprovalStatus;
        }
        if (body.variationDescription && body.variationAmount) {
            ws.variations = [
                ...(ws.variations || []),
                {
                    description: body.variationDescription,
                    amount: Number(body.variationAmount),
                    approvedBy: req?.user?.email,
                    approvedAt: new Date(),
                },
            ];
        }
        return ws.save();
    }
    async addCoordinationMeeting(id, body, req) {
        const ws = await this.workstreamModel.findById(id).exec();
        if (!ws)
            throw new common_1.NotFoundException('Workstream not found.');
        const role = (0, request_context_1.normalizeRole)(req?.user?.role);
        if ((0, request_context_1.isClientRole)(role) || role === 'auditor') {
            throw new common_1.ForbiddenException('Permission denied.');
        }
        const scheduledAt = body.scheduledAt ? new Date(body.scheduledAt) : new Date();
        const actionItems = [];
        if (body.actionItemTitle) {
            const task = await this.taskModel.create({
                title: `[Coord Meeting] ${body.actionItemTitle}`,
                matterId: ws.engagementId,
                dueDate: scheduledAt,
                priority: 'normal',
                status: 'pending',
                assignedTo: mongoose_2.Types.ObjectId.isValid(req?.user?.userId)
                    ? new mongoose_2.Types.ObjectId(req.user.userId)
                    : undefined,
            });
            actionItems.push({
                title: body.actionItemTitle,
                assignedTo: body.assignedTo || req?.user?.email,
                generatedTaskId: String(task._id),
            });
        }
        await this.eventModel.create({
            title: `Coordination Meeting: ${body.title}`,
            matterId: ws.engagementId,
            startDate: scheduledAt,
            endDate: new Date(scheduledAt.getTime() + 60 * 60 * 1000),
            type: 'meeting',
            description: `${body.timezone || 'WAT'} — ${body.agenda || ''}`,
        });
        ws.coordinationMeetings = [
            ...(ws.coordinationMeetings || []),
            {
                title: body.title,
                scheduledAt,
                timezone: body.timezone || 'Africa/Lagos (WAT)',
                participants: body.participants || [],
                agenda: body.agenda,
                decisions: body.decisions,
                actionItems,
            },
        ];
        return ws.save();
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
    async leadCounselDashboard(matterId, req) {
        const role = (0, request_context_1.normalizeRole)(req?.user?.role);
        if ((0, request_context_1.isClientRole)(role)) {
            throw new common_1.ForbiddenException('Lead Counsel dashboard is restricted to legal team.');
        }
        const matter = await this.matterModel.findById(matterId).exec();
        if (!matter)
            throw new common_1.NotFoundException('Engagement not found.');
        const filter = { engagementId: matter._id };
        if ((0, request_context_1.isExternalRole)(role) && req?.user?.organisationId) {
            filter.organisationId = new mongoose_2.Types.ObjectId(req.user.organisationId);
        }
        const workstreams = await this.workstreamModel
            .find(filter)
            .populate('organisationId', 'name organisationType jurisdiction conflictCleared')
            .exec();
        const now = Date.now();
        const totalMilestones = workstreams.reduce((s, w) => s + (w.milestones?.length || 0), 0);
        const completedMilestones = workstreams.reduce((s, w) => s + (w.milestones || []).filter((m) => m.status === 'completed').length, 0);
        const overdueMilestones = workstreams.reduce((s, w) => s +
            (w.milestones || []).filter((m) => m.status !== 'completed' && m.dueDate && new Date(m.dueDate).getTime() < now).length, 0);
        return {
            matterId: matter._id,
            engagementMode: matter.engagementMode || 'internal',
            workstreamCount: workstreams.length,
            participatingOrganisationsCount: new Set(workstreams.map((w) => String(w.organisationId?._id || w.organisationId || 'internal'))).size,
            milestones: {
                total: totalMilestones,
                completed: completedMilestones,
                overdue: overdueMilestones,
            },
            financials: {
                totalBudget: workstreams.reduce((s, w) => s + (Number(w.budgetAmount) || 0), 0),
                totalAccrued: workstreams.reduce((s, w) => s + (Number(w.accruedAmount) || 0), 0),
                totalBilled: workstreams.reduce((s, w) => s + (Number(w.amountBilled) || 0), 0),
                totalPaid: workstreams.reduce((s, w) => s + (Number(w.paidAmount) || 0), 0),
            },
            workstreams,
        };
    }
    async offboardMandate(matterId, req) {
        const role = (0, request_context_1.normalizeRole)(req?.user?.role);
        if (!(0, request_context_1.isAdminRole)(role) && role !== 'lawyer') {
            throw new common_1.ForbiddenException('Only Lead Counsel or Administrators can close out a mandate.');
        }
        const matter = await this.matterModel.findById(matterId).exec();
        if (!matter)
            throw new common_1.NotFoundException('Engagement not found.');
        const now = new Date();
        const workstreams = await this.workstreamModel.find({ engagementId: matter._id }).exec();
        await this.workstreamModel.updateMany({ engagementId: matter._id }, { $set: { offboardedAt: now } }).exec();
        const affectedUsers = await this.userModel
            .updateMany({ assignedMatterIds: matter._id, organisationId: { $exists: true, $ne: null } }, { $pull: { assignedMatterIds: matter._id }, $inc: { tokenVersion: 1 } })
            .exec();
        await this.inviteModel
            .updateMany({ assignedMatterIds: matter._id, revokedAt: null }, { $set: { revokedAt: now } })
            .exec();
        if (mongoose_2.Types.ObjectId.isValid(req?.user?.userId)) {
            await this.auditLogModel.create({
                userId: new mongoose_2.Types.ObjectId(req.user.userId),
                action: 'collaborative_mandate_offboarded',
                entityType: 'Matter',
                entityId: matter._id,
                matterId: matter._id,
                metadata: {
                    revokedSessions: affectedUsers.modifiedCount || 0,
                    workstreamCount: workstreams.length,
                },
            });
        }
        return {
            closedAt: now.toISOString(),
            matterNumber: matter.matterNumber,
            title: matter.title,
            revokedSessions: affectedUsers.modifiedCount || 0,
            notice: 'All external access tokens and pending invitations for this mandate have been revoked. Note: revocation prevents future portal access but cannot recall copies already downloaded; confidentiality agreements remain in force.',
            totalBudget: workstreams.reduce((s, w) => s + (Number(w.budgetAmount) || 0), 0),
            totalBilled: workstreams.reduce((s, w) => s + (Number(w.amountBilled) || 0), 0),
            totalPaid: workstreams.reduce((s, w) => s + (Number(w.paidAmount) || 0), 0),
        };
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
    (0, common_1.Post)(':id/milestones'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], WorkstreamsController.prototype, "addMilestone", null);
__decorate([
    (0, common_1.Patch)(':id/milestones/:idx'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Param)('idx')),
    __param(2, (0, common_1.Body)()),
    __param(3, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object, Object]),
    __metadata("design:returntype", Promise)
], WorkstreamsController.prototype, "updateMilestone", null);
__decorate([
    (0, common_1.Post)(':id/fees'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], WorkstreamsController.prototype, "updateFees", null);
__decorate([
    (0, common_1.Post)(':id/meetings'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], WorkstreamsController.prototype, "addCoordinationMeeting", null);
__decorate([
    (0, common_1.Post)(':id/publish'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WorkstreamsController.prototype, "publishToClient", null);
__decorate([
    (0, common_1.Get)('dashboard/:matterId'),
    __param(0, (0, common_1.Param)('matterId')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WorkstreamsController.prototype, "leadCounselDashboard", null);
__decorate([
    (0, common_1.Post)('offboard-mandate/:matterId'),
    __param(0, (0, common_1.Param)('matterId')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WorkstreamsController.prototype, "offboardMandate", null);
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
    __param(2, (0, mongoose_1.InjectModel)(task_schema_1.Task.name)),
    __param(3, (0, mongoose_1.InjectModel)(event_schema_1.Event.name)),
    __param(4, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __param(5, (0, mongoose_1.InjectModel)(external_invitation_schema_1.ExternalInvitation.name)),
    __param(6, (0, mongoose_1.InjectModel)(auditlog_schema_1.AuditLog.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model])
], WorkstreamsController);
//# sourceMappingURL=workstreams.controller.js.map