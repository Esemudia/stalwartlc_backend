import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  Req,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Workstream } from './schemas/workstream.schema';
import { Matter } from '../matters/schemas/matter.schema';
import { Task } from '../tasks/schemas/task.schema';
import { Event } from '../events/schemas/event.schema';
import { User } from '../users/schemas/user.schema';
import { ExternalInvitation } from '../external-organisations/schemas/external-invitation.schema';
import { AuditLog } from '../audit/schemas/auditlog.schema';
import { isAdminRole, isClientRole, isExternalRole, normalizeRole } from '../auth/request-context';

@Controller('api/v1/workstreams')
export class WorkstreamsController {
  constructor(
    @InjectModel(Workstream.name) private workstreamModel: Model<Workstream>,
    @InjectModel(Matter.name) private matterModel: Model<Matter>,
    @InjectModel(Task.name) private taskModel: Model<Task>,
    @InjectModel(Event.name) private eventModel: Model<Event>,
    @InjectModel(User.name) private userModel: Model<User>,
    @InjectModel(ExternalInvitation.name) private inviteModel: Model<ExternalInvitation>,
    @InjectModel(AuditLog.name) private auditLogModel: Model<AuditLog>,
  ) {}

  @Get()
  async findAll(@Req() req: any, @Query('engagementId') engagementId?: string) {
    const authUser = req?.user;
    const role = normalizeRole(authUser?.role);
    const filter: any = {};

    if (engagementId && Types.ObjectId.isValid(engagementId)) {
      filter.engagementId = new Types.ObjectId(engagementId);
    }

    if (isExternalRole(role)) {
      if (!authUser?.organisationId || !Types.ObjectId.isValid(authUser.organisationId)) {
        return [];
      }
      filter.organisationId = new Types.ObjectId(authUser.organisationId);
    } else if (isClientRole(role)) {
      const clientMatters = await this.matterModel
        .find({ clientId: new Types.ObjectId(authUser.clientId) })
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

  @Post()
  async create(@Body() dto: any, @Req() req: any) {
    const role = normalizeRole(req?.user?.role);
    if (isClientRole(role) || isExternalRole(role) || role === 'auditor') {
      throw new ForbiddenException('Only Lead Counsel or Administrators can create workstreams.');
    }
    return this.workstreamModel.create({
      ...dto,
      engagementId: new Types.ObjectId(dto.engagementId),
      organisationId:
        dto.organisationId && Types.ObjectId.isValid(dto.organisationId)
          ? new Types.ObjectId(dto.organisationId)
          : undefined,
    });
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: any, @Req() req: any) {
    const authUser = req?.user;
    const role = normalizeRole(authUser?.role);
    const existing = await this.workstreamModel.findById(id).exec();
    if (!existing) throw new NotFoundException('Workstream not found.');

    if (isExternalRole(role)) {
      if (String(existing.organisationId) !== String(authUser?.organisationId)) {
        throw new ForbiddenException('You can only update your own firm workstream.');
      }
      delete dto.publicationState;
      delete dto.organisationId;
    } else if (isClientRole(role) || role === 'auditor') {
      throw new ForbiddenException('Permission denied.');
    }

    return this.workstreamModel.findByIdAndUpdate(id, dto, { new: true }).exec();
  }

  @Post(':id/milestones')
  async addMilestone(@Param('id') id: string, @Body() body: any, @Req() req: any) {
    const ws = await this.workstreamModel.findById(id).exec();
    if (!ws) throw new NotFoundException('Workstream not found.');
    const role = normalizeRole(req?.user?.role);
    if (isExternalRole(role) && String(ws.organisationId) !== String(req?.user?.organisationId)) {
      throw new ForbiddenException('Permission denied.');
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

  @Patch(':id/milestones/:idx')
  async updateMilestone(
    @Param('id') id: string,
    @Param('idx') idx: string,
    @Body() body: any,
    @Req() req: any,
  ) {
    const ws = await this.workstreamModel.findById(id).exec();
    if (!ws) throw new NotFoundException('Workstream not found.');
    const role = normalizeRole(req?.user?.role);
    if (isExternalRole(role) && String(ws.organisationId) !== String(req?.user?.organisationId)) {
      throw new ForbiddenException('Permission denied.');
    }
    const m = ws.milestones[Number(idx)];
    if (!m) throw new NotFoundException('Milestone not found.');
    if (body.status) m.status = body.status;
    if (body.acceptanceMet !== undefined) m.acceptanceMet = Boolean(body.acceptanceMet);
    if (body.deliverableSummary !== undefined) m.deliverableSummary = body.deliverableSummary;
    return ws.save();
  }

  @Post(':id/fees')
  async updateFees(@Param('id') id: string, @Body() body: any, @Req() req: any) {
    const ws = await this.workstreamModel.findById(id).exec();
    if (!ws) throw new NotFoundException('Workstream not found.');
    const role = normalizeRole(req?.user?.role);
    if (isExternalRole(role) && String(ws.organisationId) !== String(req?.user?.organisationId)) {
      throw new ForbiddenException('External firms can only update their own fee ledger.');
    }
    if (isClientRole(role) || role === 'auditor') {
      throw new ForbiddenException('Permission denied.');
    }

    if (body.feeModel) ws.feeModel = body.feeModel;
    if (body.currency) ws.currency = body.currency;
    if (body.budgetAmount !== undefined) ws.budgetAmount = Number(body.budgetAmount) || 0;
    if (body.retainerAmount !== undefined) ws.retainerAmount = Number(body.retainerAmount) || 0;
    if (body.disbursements !== undefined) ws.disbursements = Number(body.disbursements) || 0;
    if (body.accruedAmount !== undefined) ws.accruedAmount = Number(body.accruedAmount) || 0;
    if (body.amountBilled !== undefined) ws.amountBilled = Number(body.amountBilled) || 0;
    if (body.paidAmount !== undefined) ws.paidAmount = Number(body.paidAmount) || 0;
    if (body.timesheetHours !== undefined) ws.timesheetHours = Number(body.timesheetHours) || 0;
    if (body.feeApprovalStatus && (isAdminRole(role) || role === 'lawyer')) {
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

  @Post(':id/meetings')
  async addCoordinationMeeting(@Param('id') id: string, @Body() body: any, @Req() req: any) {
    const ws = await this.workstreamModel.findById(id).exec();
    if (!ws) throw new NotFoundException('Workstream not found.');
    const role = normalizeRole(req?.user?.role);
    if (isClientRole(role) || role === 'auditor') {
      throw new ForbiddenException('Permission denied.');
    }

    const scheduledAt = body.scheduledAt ? new Date(body.scheduledAt) : new Date();
    const actionItems: Array<{ title: string; assignedTo?: string; generatedTaskId?: string }> = [];

    if (body.actionItemTitle) {
      const task = await this.taskModel.create({
        title: `[Coord Meeting] ${body.actionItemTitle}`,
        matterId: ws.engagementId,
        dueDate: scheduledAt,
        priority: 'normal',
        status: 'pending',
        assignedTo: Types.ObjectId.isValid(req?.user?.userId)
          ? new Types.ObjectId(req.user.userId)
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

  @Post(':id/publish')
  async publishToClient(@Param('id') id: string, @Req() req: any) {
    const role = normalizeRole(req?.user?.role);
    if (!isAdminRole(role) && role !== 'lawyer') {
      throw new ForbiddenException('Only Lead Counsel or Administrators can publish to client.');
    }
    return this.workstreamModel
      .findByIdAndUpdate(id, { publicationState: 'client_published' }, { new: true })
      .exec();
  }

  @Get('dashboard/:matterId')
  async leadCounselDashboard(@Param('matterId') matterId: string, @Req() req: any) {
    const role = normalizeRole(req?.user?.role);
    if (isClientRole(role)) {
      throw new ForbiddenException('Lead Counsel dashboard is restricted to legal team.');
    }
    const matter = await this.matterModel.findById(matterId).exec();
    if (!matter) throw new NotFoundException('Engagement not found.');

    const filter: any = { engagementId: matter._id };
    if (isExternalRole(role) && req?.user?.organisationId) {
      filter.organisationId = new Types.ObjectId(req.user.organisationId);
    }

    const workstreams = await this.workstreamModel
      .find(filter)
      .populate('organisationId', 'name organisationType jurisdiction conflictCleared')
      .exec();

    const now = Date.now();
    const totalMilestones = workstreams.reduce((s, w) => s + (w.milestones?.length || 0), 0);
    const completedMilestones = workstreams.reduce(
      (s, w) => s + (w.milestones || []).filter((m) => m.status === 'completed').length,
      0,
    );
    const overdueMilestones = workstreams.reduce(
      (s, w) =>
        s +
        (w.milestones || []).filter(
          (m) => m.status !== 'completed' && m.dueDate && new Date(m.dueDate).getTime() < now,
        ).length,
      0,
    );

    return {
      matterId: matter._id,
      engagementMode: matter.engagementMode || 'internal',
      workstreamCount: workstreams.length,
      participatingOrganisationsCount: new Set(
        workstreams.map((w) => String(w.organisationId?._id || w.organisationId || 'internal')),
      ).size,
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

  @Post('offboard-mandate/:matterId')
  async offboardMandate(@Param('matterId') matterId: string, @Req() req: any) {
    const role = normalizeRole(req?.user?.role);
    if (!isAdminRole(role) && role !== 'lawyer') {
      throw new ForbiddenException('Only Lead Counsel or Administrators can close out a mandate.');
    }
    const matter = await this.matterModel.findById(matterId).exec();
    if (!matter) throw new NotFoundException('Engagement not found.');

    const now = new Date();
    const workstreams = await this.workstreamModel.find({ engagementId: matter._id }).exec();
    await this.workstreamModel.updateMany({ engagementId: matter._id }, { $set: { offboardedAt: now } }).exec();

    // Revoke external users assigned solely or specifically to this mandate
    const affectedUsers = await this.userModel
      .updateMany(
        { assignedMatterIds: matter._id, organisationId: { $exists: true, $ne: null } },
        { $pull: { assignedMatterIds: matter._id }, $inc: { tokenVersion: 1 } },
      )
      .exec();

    await this.inviteModel
      .updateMany(
        { assignedMatterIds: matter._id, revokedAt: null },
        { $set: { revokedAt: now } },
      )
      .exec();

    if (Types.ObjectId.isValid(req?.user?.userId)) {
      await this.auditLogModel.create({
        userId: new Types.ObjectId(req.user.userId),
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
      notice:
        'All external access tokens and pending invitations for this mandate have been revoked. Note: revocation prevents future portal access but cannot recall copies already downloaded; confidentiality agreements remain in force.',
      totalBudget: workstreams.reduce((s, w) => s + (Number(w.budgetAmount) || 0), 0),
      totalBilled: workstreams.reduce((s, w) => s + (Number(w.amountBilled) || 0), 0),
      totalPaid: workstreams.reduce((s, w) => s + (Number(w.paidAmount) || 0), 0),
    };
  }

  @Get('closeout/:matterId')
  async exportCloseout(@Param('matterId') matterId: string, @Req() req: any) {
    const role = normalizeRole(req?.user?.role);
    if (!isAdminRole(role) && role !== 'lawyer' && role !== 'auditor') {
      throw new ForbiddenException('Only Lead Counsel, Administrators, or Auditors can export mandate close-out.');
    }
    const matter = await this.matterModel.findById(matterId).exec();
    if (!matter) throw new NotFoundException('Engagement not found.');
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
}
