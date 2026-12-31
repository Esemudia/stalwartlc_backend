import { Controller, Get, Post, Body, Patch, Param, Delete, Headers, Req, ForbiddenException } from '@nestjs/common';
import { isExternalRole, normalizeRole } from '../auth/request-context';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Task } from './schemas/task.schema';
import { User } from '../users/schemas/user.schema';
import { Matter } from '../matters/schemas/matter.schema';
import { Message } from '../communications/schemas/message.schema';
import { EmailService } from '../communications/email.service';

@Controller('api/v1/tasks')
export class TasksController {
    constructor(
        @InjectModel(Task.name) private readonly model: Model<Task>,
        @InjectModel(User.name) private readonly userModel: Model<User>,
        @InjectModel(Matter.name) private readonly matterModel: Model<Matter>,
        @InjectModel(Message.name) private readonly messageModel: Model<Message>,
        private readonly emailService: EmailService,
    ) { }

    private async notifyAssignedCounsel(params: {
        task: Task;
        assignedTo: any;
        actorName: string;
        actorRole: string;
        actorEmail?: string;
        actorId?: string;
        isReassignment?: boolean;
    }) {
        const { task, assignedTo, actorName, actorRole, actorEmail, actorId, isReassignment } = params;
        if (!assignedTo) return;

        try {
            const rawAssignee = typeof assignedTo === 'object' ? (assignedTo._id || assignedTo.id || '') : String(assignedTo);
            const assigneeStr = String(rawAssignee || '').trim();
            if (!assigneeStr) return;

            let counsel: User | null = null;
            if (Types.ObjectId.isValid(assigneeStr)) {
                counsel = await this.userModel.findById(assigneeStr).exec();
            }
            if (!counsel && assigneeStr.includes('@')) {
                counsel = await this.userModel.findOne({ email: assigneeStr.toLowerCase() }).exec();
            }
            if (!counsel) return;

            const counselName = `${counsel.firstName || ''} ${counsel.lastName || ''}`.trim() || counsel.email || 'Counsel';

            let matterTitle: string | undefined;
            let resolvedMatterId: Types.ObjectId | undefined;
            if (task.matterId) {
                const rawMid = String(task.matterId);
                if (Types.ObjectId.isValid(rawMid)) {
                    const m = await this.matterModel.findById(rawMid).exec();
                    if (m) {
                        resolvedMatterId = m._id as Types.ObjectId;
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

            // 1. Send email notification (best-effort; never blocks task creation)
            let emailStatus: 'sent' | 'failed' | 'not_configured' | 'skipped' = 'skipped';
            let emailProvider = 'none';
            let emailError: string | undefined;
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

            // 2. Persist in-app counsel notification in Message collection
            await this.messageModel.create({
                subject,
                from: actorEmail || 'administration@stalwartlc.com',
                senderName: actorName,
                senderRole: actorRole,
                senderId: actorId && Types.ObjectId.isValid(actorId) ? new Types.ObjectId(actorId) : undefined,
                to: counsel.email,
                recipientId: counsel._id as Types.ObjectId,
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
        } catch {
            // Never fail task creation/update if notification delivery encounters an error
        }
    }

    @Post()
    async create(
        @Body() createDto: any,
        @Headers('x-user-role') headerRole?: string,
        @Headers('x-user-name') headerName?: string,
        @Headers('x-user-email') headerEmail?: string,
        @Headers('x-user-id') headerId?: string,
    ) {
        const creatorRole = createDto.creatorRole || headerRole || 'super_admin';
        const creatorName = createDto.creatorName || headerName || 'Staff';

        // Tasks created by lawyers require admin approval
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

    @Get()
    async findAll(@Req() req: any) {
        const authUser = req?.user;
        if (isExternalRole(normalizeRole(authUser?.role))) {
            const matterIds = (authUser?.assignedMatterIds || [])
                .filter((id: string) => Types.ObjectId.isValid(id))
                .map((id: string) => new Types.ObjectId(id));
            if (authUser?.organisationId && Types.ObjectId.isValid(authUser.organisationId)) {
                const orgMatters = await this.matterModel
                    .find({ externalOrganisationIds: new Types.ObjectId(authUser.organisationId) })
                    .select('_id')
                    .exec();
                for (const m of orgMatters) {
                    if (!matterIds.some((id: Types.ObjectId) => id.equals(m._id as Types.ObjectId))) {
                        matterIds.push(m._id as Types.ObjectId);
                    }
                }
            }
            if (matterIds.length === 0) return [];
            return await this.model.find({ matterId: { $in: matterIds } }).sort({ createdAt: -1 }).exec();
        }
        return await this.model.find().sort({ createdAt: -1 }).exec();
    }

    @Get('notifications')
    async getCounselNotifications(
        @Headers('x-user-id') headerId?: string,
        @Headers('x-user-email') headerEmail?: string,
    ) {
        const orClauses: any[] = [];
        if (headerId && Types.ObjectId.isValid(headerId)) {
            orClauses.push({ recipientId: new Types.ObjectId(headerId) });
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

    @Patch('notifications/read-all')
    async markAllNotificationsRead(
        @Headers('x-user-id') headerId?: string,
        @Headers('x-user-email') headerEmail?: string,
    ) {
        const orClauses: any[] = [];
        if (headerId && Types.ObjectId.isValid(headerId)) {
            orClauses.push({ recipientId: new Types.ObjectId(headerId) });
        }
        if (headerEmail && headerEmail.trim()) {
            const cleanEmail = headerEmail.trim().toLowerCase();
            orClauses.push({ to: { $regex: new RegExp(`^${cleanEmail.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') } });
            const matchedUser = await this.userModel.findOne({ email: cleanEmail }).exec();
            if (matchedUser?._id) {
                orClauses.push({ recipientId: matchedUser._id });
            }
        }
        if (orClauses.length === 0) return { modifiedCount: 0 };

        const res = await this.messageModel.updateMany(
            { category: 'task_notification', isRead: false, $or: orClauses },
            { $set: { isRead: true, readAt: new Date() } },
        ).exec();
        return { modifiedCount: res.modifiedCount || 0 };
    }

    @Patch('notifications/:notifId/read')
    async markNotificationRead(@Param('notifId') notifId: string) {
        if (!Types.ObjectId.isValid(notifId)) return null;
        return await this.messageModel.findByIdAndUpdate(
            notifId,
            { $set: { isRead: true, readAt: new Date() } },
            { new: true },
        ).exec();
    }

    @Get('pending-approvals')
    async findPendingApprovals() {
        return await this.model.find({ approvalStatus: 'pending_approval' }).sort({ createdAt: -1 }).exec();
    }

    @Get(':id')
    async findOne(@Param('id') id: string) {
        return await this.model.findById(id).exec();
    }

    @Patch(':id/approve')
    async approveTask(
        @Param('id') id: string,
        @Body() body: any,
        @Headers('x-user-role') userRole?: string,
        @Headers('x-user-name') userName?: string
    ) {
        const role = body.role || userRole || 'super_admin';
        // Only admin / super_admin / exec_secretary can approve lawyer tasks
        if (role === 'lawyer') {
            throw new ForbiddenException('Lawyers cannot approve their own tasks. Only Administrator has approval privilege.');
        }

        const approver = body.approvedBy || userName || 'Administrator';
        return await this.model.findByIdAndUpdate(
            id,
            {
                approvalStatus: 'approved',
                approvedBy: approver,
                approvedAt: new Date(),
                rejectionReason: null
            },
            { new: true }
        ).exec();
    }

    @Patch(':id/reject')
    async rejectTask(
        @Param('id') id: string,
        @Body() body: any,
        @Headers('x-user-role') userRole?: string
    ) {
        const role = body.role || userRole || 'super_admin';
        if (role === 'lawyer') {
            throw new ForbiddenException('Lawyers cannot reject tasks. Only Administrator has approval privilege.');
        }

        return await this.model.findByIdAndUpdate(
            id,
            {
                approvalStatus: 'rejected',
                rejectionReason: body.reason || 'Rejected by administration review.'
            },
            { new: true }
        ).exec();
    }

    @Patch(':id')
    async update(
        @Param('id') id: string,
        @Body() updateDto: any,
        @Headers('x-user-role') headerRole?: string,
        @Headers('x-user-name') headerName?: string,
        @Headers('x-user-email') headerEmail?: string,
        @Headers('x-user-id') headerId?: string,
    ) {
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

    @Delete(':id')
    async remove(
        @Param('id') id: string,
        @Headers('x-user-role') userRole?: string
    ) {
        if (userRole === 'lawyer') {
            throw new ForbiddenException('Only Administrators have permission to delete tasks.');
        }
        return await this.model.findByIdAndDelete(id).exec();
    }
}
