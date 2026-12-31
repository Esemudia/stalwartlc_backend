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
exports.TasksController = void 0;
const common_1 = require("@nestjs/common");
const request_context_1 = require("../auth/request-context");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const task_schema_1 = require("./schemas/task.schema");
const user_schema_1 = require("../users/schemas/user.schema");
const matter_schema_1 = require("../matters/schemas/matter.schema");
const message_schema_1 = require("../communications/schemas/message.schema");
const email_service_1 = require("../communications/email.service");
let TasksController = class TasksController {
    model;
    userModel;
    matterModel;
    messageModel;
    emailService;
    constructor(model, userModel, matterModel, messageModel, emailService) {
        this.model = model;
        this.userModel = userModel;
        this.matterModel = matterModel;
        this.messageModel = messageModel;
        this.emailService = emailService;
    }
    async notifyAssignedCounsel(params) {
        const { task, assignedTo, actorName, actorRole, actorEmail, actorId, isReassignment } = params;
        if (!assignedTo)
            return;
        try {
            const rawAssignee = typeof assignedTo === 'object' ? (assignedTo._id || assignedTo.id || '') : String(assignedTo);
            const assigneeStr = String(rawAssignee || '').trim();
            if (!assigneeStr)
                return;
            let counsel = null;
            if (mongoose_2.Types.ObjectId.isValid(assigneeStr)) {
                counsel = await this.userModel.findById(assigneeStr).exec();
            }
            if (!counsel && assigneeStr.includes('@')) {
                counsel = await this.userModel.findOne({ email: assigneeStr.toLowerCase() }).exec();
            }
            if (!counsel)
                return;
            const counselName = `${counsel.firstName || ''} ${counsel.lastName || ''}`.trim() || counsel.email || 'Counsel';
            let matterTitle;
            let resolvedMatterId;
            if (task.matterId) {
                const rawMid = String(task.matterId);
                if (mongoose_2.Types.ObjectId.isValid(rawMid)) {
                    const m = await this.matterModel.findById(rawMid).exec();
                    if (m) {
                        resolvedMatterId = m._id;
                        matterTitle = `${m.matterNumber ? `[${m.matterNumber}] ` : ''}${m.title}`;
                    }
                }
            }
            const dueLabel = task.dueDate
                ? new Date(task.dueDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
                : undefined;
            const subject = isReassignment
                ? `Task Reassigned to You: ${task.title}`
                : `New Task Assigned: ${task.title}`;
            const bodyLines = [
                `You have been assigned a task by ${actorName}.`,
                `Task: ${task.title}`,
                `Priority: ${(task.priority || 'normal').toUpperCase()}`,
                ...(dueLabel ? [`Due Date: ${dueLabel}`] : []),
                ...(matterTitle ? [`Matter: ${matterTitle}`] : []),
                ...(task.description ? ['', `Details: ${task.description}`] : []),
            ];
            const bodyText = bodyLines.join('\n');
            let emailStatus = 'skipped';
            let emailProvider = 'none';
            let emailError;
            if (counsel.email) {
                const emailRes = await this.emailService.sendEmail({
                    to: counsel.email,
                    subject,
                    body: bodyText,
                    clientName: counselName,
                    matterTitle,
                    senderName: actorName,
                    senderEmail: actorEmail,
                    senderRole: actorRole,
                    nextStep: task.title,
                    followUpDateLabel: dueLabel,
                });
                emailStatus = emailRes.status;
                emailProvider = emailRes.provider;
                emailError = emailRes.error;
            }
            await this.messageModel.create({
                subject,
                from: actorEmail || 'administration@stalwartlc.com',
                senderName: actorName,
                senderRole: actorRole,
                senderId: actorId && mongoose_2.Types.ObjectId.isValid(actorId) ? new mongoose_2.Types.ObjectId(actorId) : undefined,
                to: counsel.email,
                recipientId: counsel._id,
                recipientName: counselName,
                body: bodyText,
                message: bodyText,
                nextStep: task.title,
                followUpDate: task.dueDate || undefined,
                direction: 'inbound',
                status: 'received',
                channel: 'task_notification',
                category: 'task_notification',
                deliveryChannels: counsel.email ? ['in_app', 'email'] : ['in_app'],
                emailStatus,
                emailProvider,
                emailError,
                matterId: resolvedMatterId,
                matterTitle,
                threadId: String(task._id),
                sentAt: new Date(),
                receivedAt: new Date(),
                isRead: false,
            });
        }
        catch {
        }
    }
    async create(createDto, headerRole, headerName, headerEmail, headerId) {
        const creatorRole = createDto.creatorRole || headerRole || 'super_admin';
        const creatorName = createDto.creatorName || headerName || 'Staff';
        const approvalStatus = creatorRole === 'lawyer' ? 'pending_approval' : (createDto.approvalStatus || 'approved');
        const taskData = {
            ...createDto,
            creatorRole,
            creatorName,
            approvalStatus,
            ...(approvalStatus === 'approved' && !createDto.approvedAt ? { approvedAt: new Date() } : {})
        };
        if (taskData.assignedTo === '' || taskData.assignedTo === null) {
            delete taskData.assignedTo;
        }
        if (taskData.matterId === '' || taskData.matterId === null) {
            delete taskData.matterId;
        }
        const created = new this.model(taskData);
        const saved = await created.save();
        if (saved.assignedTo) {
            await this.notifyAssignedCounsel({
                task: saved,
                assignedTo: saved.assignedTo,
                actorName: creatorName,
                actorRole: creatorRole,
                actorEmail: headerEmail,
                actorId: headerId,
                isReassignment: false,
            });
        }
        return saved;
    }
    async findAll(req) {
        const authUser = req?.user;
        if ((0, request_context_1.isExternalRole)((0, request_context_1.normalizeRole)(authUser?.role))) {
            const matterIds = (authUser?.assignedMatterIds || [])
                .filter((id) => mongoose_2.Types.ObjectId.isValid(id))
                .map((id) => new mongoose_2.Types.ObjectId(id));
            if (authUser?.organisationId && mongoose_2.Types.ObjectId.isValid(authUser.organisationId)) {
                const orgMatters = await this.matterModel
                    .find({ externalOrganisationIds: new mongoose_2.Types.ObjectId(authUser.organisationId) })
                    .select('_id')
                    .exec();
                for (const m of orgMatters) {
                    if (!matterIds.some((id) => id.equals(m._id))) {
                        matterIds.push(m._id);
                    }
                }
            }
            if (matterIds.length === 0)
                return [];
            return await this.model.find({ matterId: { $in: matterIds } }).sort({ createdAt: -1 }).exec();
        }
        return await this.model.find().sort({ createdAt: -1 }).exec();
    }
    async getCounselNotifications(headerId, headerEmail) {
        const orClauses = [];
        if (headerId && mongoose_2.Types.ObjectId.isValid(headerId)) {
            orClauses.push({ recipientId: new mongoose_2.Types.ObjectId(headerId) });
        }
        if (headerEmail && headerEmail.trim()) {
            const cleanEmail = headerEmail.trim().toLowerCase();
            orClauses.push({ to: { $regex: new RegExp(`^${cleanEmail.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') } });
            const matchedUser = await this.userModel.findOne({ email: cleanEmail }).exec();
            if (matchedUser?._id) {
                orClauses.push({ recipientId: matchedUser._id });
            }
        }
        if (orClauses.length === 0) {
            return { notifications: [], unreadCount: 0 };
        }
        const notifications = await this.messageModel
            .find({
            category: 'task_notification',
            $or: orClauses,
        })
            .sort({ createdAt: -1 })
            .limit(40)
            .exec();
        const unreadCount = notifications.filter(n => n.isRead === false).length;
        return { notifications, unreadCount };
    }
    async markAllNotificationsRead(headerId, headerEmail) {
        const orClauses = [];
        if (headerId && mongoose_2.Types.ObjectId.isValid(headerId)) {
            orClauses.push({ recipientId: new mongoose_2.Types.ObjectId(headerId) });
        }
        if (headerEmail && headerEmail.trim()) {
            const cleanEmail = headerEmail.trim().toLowerCase();
            orClauses.push({ to: { $regex: new RegExp(`^${cleanEmail.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') } });
            const matchedUser = await this.userModel.findOne({ email: cleanEmail }).exec();
            if (matchedUser?._id) {
                orClauses.push({ recipientId: matchedUser._id });
            }
        }
        if (orClauses.length === 0)
            return { modifiedCount: 0 };
        const res = await this.messageModel.updateMany({ category: 'task_notification', isRead: false, $or: orClauses }, { $set: { isRead: true, readAt: new Date() } }).exec();
        return { modifiedCount: res.modifiedCount || 0 };
    }
    async markNotificationRead(notifId) {
        if (!mongoose_2.Types.ObjectId.isValid(notifId))
            return null;
        return await this.messageModel.findByIdAndUpdate(notifId, { $set: { isRead: true, readAt: new Date() } }, { new: true }).exec();
    }
    async findPendingApprovals() {
        return await this.model.find({ approvalStatus: 'pending_approval' }).sort({ createdAt: -1 }).exec();
    }
    async findOne(id) {
        return await this.model.findById(id).exec();
    }
    async approveTask(id, body, userRole, userName) {
        const role = body.role || userRole || 'super_admin';
        if (role === 'lawyer') {
            throw new common_1.ForbiddenException('Lawyers cannot approve their own tasks. Only Administrator has approval privilege.');
        }
        const approver = body.approvedBy || userName || 'Administrator';
        return await this.model.findByIdAndUpdate(id, {
            approvalStatus: 'approved',
            approvedBy: approver,
            approvedAt: new Date(),
            rejectionReason: null
        }, { new: true }).exec();
    }
    async rejectTask(id, body, userRole) {
        const role = body.role || userRole || 'super_admin';
        if (role === 'lawyer') {
            throw new common_1.ForbiddenException('Lawyers cannot reject tasks. Only Administrator has approval privilege.');
        }
        return await this.model.findByIdAndUpdate(id, {
            approvalStatus: 'rejected',
            rejectionReason: body.reason || 'Rejected by administration review.'
        }, { new: true }).exec();
    }
    async update(id, updateDto, headerRole, headerName, headerEmail, headerId) {
        const existing = await this.model.findById(id).exec();
        const prevAssignee = existing?.assignedTo ? String(existing.assignedTo) : '';
        const updated = await this.model.findByIdAndUpdate(id, updateDto, { new: true }).exec();
        const nextAssignee = updated?.assignedTo ? String(updated.assignedTo) : '';
        if (updated && nextAssignee && nextAssignee !== prevAssignee) {
            await this.notifyAssignedCounsel({
                task: updated,
                assignedTo: nextAssignee,
                actorName: headerName || 'Administration',
                actorRole: headerRole || 'super_admin',
                actorEmail: headerEmail,
                actorId: headerId,
                isReassignment: Boolean(prevAssignee),
            });
        }
        return updated;
    }
    async remove(id, userRole) {
        if (userRole === 'lawyer') {
            throw new common_1.ForbiddenException('Only Administrators have permission to delete tasks.');
        }
        return await this.model.findByIdAndDelete(id).exec();
    }
};
exports.TasksController = TasksController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Headers)('x-user-role')),
    __param(2, (0, common_1.Headers)('x-user-name')),
    __param(3, (0, common_1.Headers)('x-user-email')),
    __param(4, (0, common_1.Headers)('x-user-id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String, String]),
    __metadata("design:returntype", Promise)
], TasksController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], TasksController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('notifications'),
    __param(0, (0, common_1.Headers)('x-user-id')),
    __param(1, (0, common_1.Headers)('x-user-email')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], TasksController.prototype, "getCounselNotifications", null);
__decorate([
    (0, common_1.Patch)('notifications/read-all'),
    __param(0, (0, common_1.Headers)('x-user-id')),
    __param(1, (0, common_1.Headers)('x-user-email')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], TasksController.prototype, "markAllNotificationsRead", null);
__decorate([
    (0, common_1.Patch)('notifications/:notifId/read'),
    __param(0, (0, common_1.Param)('notifId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TasksController.prototype, "markNotificationRead", null);
__decorate([
    (0, common_1.Get)('pending-approvals'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], TasksController.prototype, "findPendingApprovals", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TasksController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id/approve'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Headers)('x-user-role')),
    __param(3, (0, common_1.Headers)('x-user-name')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String, String]),
    __metadata("design:returntype", Promise)
], TasksController.prototype, "approveTask", null);
__decorate([
    (0, common_1.Patch)(':id/reject'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Headers)('x-user-role')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String]),
    __metadata("design:returntype", Promise)
], TasksController.prototype, "rejectTask", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Headers)('x-user-role')),
    __param(3, (0, common_1.Headers)('x-user-name')),
    __param(4, (0, common_1.Headers)('x-user-email')),
    __param(5, (0, common_1.Headers)('x-user-id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String, String, String, String]),
    __metadata("design:returntype", Promise)
], TasksController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('x-user-role')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], TasksController.prototype, "remove", null);
exports.TasksController = TasksController = __decorate([
    (0, common_1.Controller)('api/v1/tasks'),
    __param(0, (0, mongoose_1.InjectModel)(task_schema_1.Task.name)),
    __param(1, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __param(2, (0, mongoose_1.InjectModel)(matter_schema_1.Matter.name)),
    __param(3, (0, mongoose_1.InjectModel)(message_schema_1.Message.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        email_service_1.EmailService])
], TasksController);
//# sourceMappingURL=tasks.controller.js.map