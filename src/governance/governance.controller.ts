import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  Req,
  Res,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Response } from 'express';
import { StatutoryRegister } from './schemas/statutory-register.schema';
import { CorporateEvent } from './schemas/corporate-event.schema';
import { BoardMeeting } from './schemas/board-meeting.schema';
import { ObligationsService } from '../obligations/obligations.service';
import { WorkflowApprovalService } from '../approvals/workflow-approval.service';
import { Task } from '../tasks/schemas/task.schema';
import { Entity } from '../entities/schemas/entity.schema';
import { isAdminRole, isClientRole, isExternalRole, normalizeRole } from '../auth/request-context';

@Controller('api/v1/governance')
export class GovernanceController {
  constructor(
    @InjectModel(StatutoryRegister.name) private registerModel: Model<StatutoryRegister>,
    @InjectModel(CorporateEvent.name) private eventModel: Model<CorporateEvent>,
    @InjectModel(BoardMeeting.name) private meetingModel: Model<BoardMeeting>,
    @InjectModel(Task.name) private taskModel: Model<Task>,
    @InjectModel(Entity.name) private entityModel: Model<Entity>,
    private readonly obligationsService: ObligationsService,
    private readonly workflowApprovalService: WorkflowApprovalService,
  ) {}

  private async resolveClientId(entityId: string): Promise<Types.ObjectId | undefined> {
    if (!Types.ObjectId.isValid(entityId)) return undefined;
    const ent = await this.entityModel.findById(entityId).select('clientId').exec();
    return ent?.clientId;
  }

  // ── Statutory Registers ───────────────────────────────────────────────────
  @Get('registers')
  async listRegisters(
    @Req() req: any,
    @Query('entityId') entityId?: string,
    @Query('clientId') clientId?: string,
  ) {
    const authUser = req?.user;
    const role = normalizeRole(authUser?.role);
    if (isExternalRole(role)) return [];
    const filter: any = {};
    if (isClientRole(role) && authUser?.clientId) {
      filter.clientId = new Types.ObjectId(authUser.clientId);
    } else if (clientId && Types.ObjectId.isValid(clientId)) {
      filter.clientId = new Types.ObjectId(clientId);
    }
    if (entityId && Types.ObjectId.isValid(entityId)) {
      filter.entityId = new Types.ObjectId(entityId);
    }
    return this.registerModel.find(filter).populate('entityId', 'name rcNumber').exec();
  }

  @Post('registers/entry')
  async addRegisterEntry(
    @Body() body: { entityId: string; registerType: string; entry: any },
    @Req() req: any,
  ) {
    const role = normalizeRole(req?.user?.role);
    if (isClientRole(role) || isExternalRole(role) || role === 'auditor') {
      throw new ForbiddenException('Only firm counsel or administrators can update statutory registers.');
    }
    const entityObjId = new Types.ObjectId(body.entityId);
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
    reg.amendmentHistory = [
      ...(reg.amendmentHistory || []),
      {
        amendedAt: new Date(),
        amendedBy: req?.user?.email || 'Counsel',
        summary: `Added entry: ${body.entry?.name || body.registerType}`,
      },
    ];
    return reg.save();
  }

  @Get('registers/export')
  async exportRegisters(
    @Req() req: any,
    @Res() res: Response,
    @Query('entityId') entityId?: string,
    @Query('clientId') clientId?: string,
  ) {
    const authUser = req?.user;
    const role = normalizeRole(authUser?.role);
    if (isExternalRole(role)) throw new ForbiddenException('Permission denied.');
    const filter: any = {};
    if (isClientRole(role) && authUser?.clientId) {
      filter.clientId = new Types.ObjectId(authUser.clientId);
    } else if (clientId && Types.ObjectId.isValid(clientId)) {
      filter.clientId = new Types.ObjectId(clientId);
    }
    if (entityId && Types.ObjectId.isValid(entityId)) {
      filter.entityId = new Types.ObjectId(entityId);
    }
    const regs = await this.registerModel.find(filter).populate('entityId', 'name rcNumber').exec();
    const rows = ['Entity,RC Number,Register Type,Name,Role/Capacity,Holding/Share,Status,Effective Date'];
    for (const r of regs) {
      const ent: any = r.entityId || {};
      for (const e of r.entries || []) {
        rows.push(
          [
            ent.name || '',
            ent.rcNumber || '',
            r.registerType,
            e.name || '',
            e.roleOrCapacity || '',
            e.holdingOrShare || '',
            e.status || '',
            e.effectiveDate ? new Date(e.effectiveDate).toISOString().slice(0, 10) : '',
          ]
            .map((v) => `"${String(v).replace(/"/g, '""')}"`)
            .join(','),
        );
      }
    }
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="statutory-registers.csv"');
    return res.send(rows.join('\n'));
  }

  // ── Corporate Events ──────────────────────────────────────────────────────
  @Get('events')
  async listEvents(
    @Req() req: any,
    @Query('entityId') entityId?: string,
    @Query('clientId') clientId?: string,
  ) {
    const authUser = req?.user;
    const role = normalizeRole(authUser?.role);
    if (isExternalRole(role)) return [];
    const filter: any = {};
    if (isClientRole(role) && authUser?.clientId) {
      filter.clientId = new Types.ObjectId(authUser.clientId);
    } else if (clientId && Types.ObjectId.isValid(clientId)) {
      filter.clientId = new Types.ObjectId(clientId);
    }
    if (entityId && Types.ObjectId.isValid(entityId)) {
      filter.entityId = new Types.ObjectId(entityId);
    }
    return this.eventModel.find(filter).populate('entityId', 'name').sort({ effectiveDate: -1 }).exec();
  }

  @Post('events')
  async createEvent(@Body() dto: any, @Req() req: any) {
    const role = normalizeRole(req?.user?.role);
    if (isClientRole(role) || isExternalRole(role) || role === 'auditor') {
      throw new ForbiddenException('Only firm counsel or administrators can record corporate events.');
    }
    const clientId = await this.resolveClientId(dto.entityId);
    return this.eventModel.create({
      ...dto,
      entityId: new Types.ObjectId(dto.entityId),
      clientId,
      effectiveDate: new Date(dto.effectiveDate),
    });
  }

  @Post('events/:id/verify')
  async verifyEvent(@Param('id') id: string, @Req() req: any) {
    const role = normalizeRole(req?.user?.role);
    if (isClientRole(role) || isExternalRole(role) || role === 'auditor') {
      throw new ForbiddenException('Only firm counsel or administrators can verify corporate events.');
    }
    const ev = await this.eventModel.findById(id).exec();
    if (!ev) throw new NotFoundException('Corporate event not found.');
    if (ev.verified) return ev;

    const filingDeadline = new Date(ev.effectiveDate.getTime() + 14 * 24 * 60 * 60 * 1000);
    const obligation = await this.obligationsService.createObligation({
      entityId: String(ev.entityId),
      clientId: ev.clientId ? String(ev.clientId) : undefined,
      sourceType: 'statute',
      sourceId: ev._id,
      title: `Statutory Filing: ${ev.title} (${ev.eventType})`,
      description: `Auto-generated from verified corporate event on ${ev.effectiveDate.toDateString()}.`,
      legalDeadline: filingDeadline,
      ownerId: Types.ObjectId.isValid(req?.user?.userId) ? req.user.userId : undefined,
    });

    const task = await this.taskModel.create({
      title: `File ${ev.eventType}: ${ev.title}`,
      description: `Statutory filing generated upon verification of corporate event.`,
      dueDate: filingDeadline,
      priority: 'high',
      status: 'pending',
      assignedTo: Types.ObjectId.isValid(req?.user?.userId) ? new Types.ObjectId(req.user.userId) : undefined,
    });

    ev.verified = true;
    ev.verifiedAt = new Date();
    if (Types.ObjectId.isValid(req?.user?.userId)) {
      ev.verifiedBy = new Types.ObjectId(req.user.userId);
      const approval = await this.workflowApprovalService.submitApproval({
        sourceType: 'corporate_event',
        sourceId: String(ev._id),
        entityId: String(ev.entityId),
        title: `Corporate Event Approval: ${ev.title}`,
        requestedBy: req.user.userId,
        comment: `Verified corporate event (${ev.eventType})`,
      });
      ev.generatedApprovalId = approval._id as Types.ObjectId;
    }
    ev.generatedObligationIds.push(obligation._id as Types.ObjectId);
    ev.generatedTaskIds.push(task._id as Types.ObjectId);
    return ev.save();
  }

  // ── Boardroom & Meetings ──────────────────────────────────────────────────
  @Get('meetings')
  async listMeetings(
    @Req() req: any,
    @Query('entityId') entityId?: string,
    @Query('clientId') clientId?: string,
  ) {
    const authUser = req?.user;
    const role = normalizeRole(authUser?.role);
    if (isExternalRole(role)) return [];
    const filter: any = {};
    if (isClientRole(role) && authUser?.clientId) {
      filter.clientId = new Types.ObjectId(authUser.clientId);
    } else if (clientId && Types.ObjectId.isValid(clientId)) {
      filter.clientId = new Types.ObjectId(clientId);
    }
    if (entityId && Types.ObjectId.isValid(entityId)) {
      filter.entityId = new Types.ObjectId(entityId);
    }
    return this.meetingModel.find(filter).populate('entityId', 'name').sort({ scheduledDate: -1 }).exec();
  }

  @Post('meetings')
  async createMeeting(@Body() dto: any, @Req() req: any) {
    const role = normalizeRole(req?.user?.role);
    if (isClientRole(role) || isExternalRole(role) || role === 'auditor') {
      throw new ForbiddenException('Only firm counsel or administrators can schedule board meetings.');
    }
    const ent = Types.ObjectId.isValid(dto.entityId)
      ? await this.entityModel.findById(dto.entityId).exec()
      : null;
    const clientId = ent?.clientId;
    const attendees = Array.isArray(dto.attendees) ? dto.attendees : [];
    const presentCount = attendees.filter((a: any) => a.present).length;
    const entityQuorum =
      dto.meetingType === 'Committee Meeting'
        ? ent?.governanceRules?.committeeQuorum
        : ent?.governanceRules?.boardQuorum;
    const quorumRequired = Number(dto.quorumRequired) || Number(entityQuorum) || 2;

    return this.meetingModel.create({
      ...dto,
      entityId: new Types.ObjectId(dto.entityId),
      clientId,
      scheduledDate: new Date(dto.scheduledDate),
      noticeDate: dto.noticeDate ? new Date(dto.noticeDate) : new Date(),
      quorumRequired,
      quorumMet: presentCount >= quorumRequired,
    });
  }

  @Get('meetings/:id/pack')
  async exportBoardPack(@Param('id') id: string, @Req() req: any, @Res() res: Response) {
    const meeting = await this.meetingModel.findById(id).populate('entityId', 'name rcNumber').exec();
    if (!meeting) throw new NotFoundException('Board meeting not found.');
    const authUser = req?.user;
    if (isClientRole(authUser?.role) && String(meeting.clientId) !== String(authUser?.clientId)) {
      throw new ForbiddenException('Access denied.');
    }
    const ent: any = meeting.entityId || {};
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>${meeting.title} — Board Pack</title>
      <style>body{font-family:Georgia,serif;max-width:820px;margin:40px auto;color:#111;line-height:1.5}h1,h2{color:#0b1f3a}.print-btn{background:#0b1f3a;color:#fff;border:none;padding:8px 14px;border-radius:4px;cursor:pointer;float:right}@media print{.print-btn{display:none}}table{width:100%;border-collapse:collapse;margin:12px 0}th,td{border:1px solid #ccc;padding:8px;text-align:left;font-size:13px}</style></head>
      <body><button class="print-btn" onclick="window.print()">Print / Save as PDF</button><h1>${ent.name || 'Company'} — Board Pack</h1>
      <h2>${meeting.title} (${meeting.meetingType})</h2>
      <p><strong>Scheduled:</strong> ${new Date(meeting.scheduledDate).toDateString()} | <strong>Quorum Required:</strong> ${meeting.quorumRequired} | <strong>Minutes Status:</strong> ${meeting.minutesStatus}</p>
      <h3>Index &amp; Agenda</h3><ol>${(meeting.agendaItems || []).map((a) => `<li><strong>${a.title}</strong> (${a.outcome || 'pending'})</li>`).join('') || '<li>General Business</li>'}</ol>
      <h3>Proposed / Approved Resolutions</h3><ul>${(meeting.resolutions || []).map((r) => `<li>${r.title} [${r.status}]</li>`).join('') || '<li>None</li>'}</ul>
      ${meeting.minutesSummary ? `<h3>Minutes Summary</h3><p>${meeting.minutesSummary}</p>` : ''}
      </body></html>`;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="board-pack-${meeting._id}.html"`);
    return res.send(html);
  }

  @Get('resolutions')
  async searchResolutions(
    @Req() req: any,
    @Query('clientId') clientId?: string,
    @Query('q') q?: string,
  ) {
    const authUser = req?.user;
    const role = normalizeRole(authUser?.role);
    if (isExternalRole(role)) return [];
    const filter: any = {};
    if (isClientRole(role) && authUser?.clientId) {
      filter.clientId = new Types.ObjectId(authUser.clientId);
    } else if (clientId && Types.ObjectId.isValid(clientId)) {
      filter.clientId = new Types.ObjectId(clientId);
    }
    const meetings = await this.meetingModel.find(filter).populate('entityId', 'name').sort({ scheduledDate: -1 }).exec();
    const term = (q || '').trim().toLowerCase();
    const out: any[] = [];
    for (const m of meetings) {
      const ent: any = m.entityId || {};
      (m.resolutions || []).forEach((r, idx) => {
        if (!term || r.title.toLowerCase().includes(term) || (r.reference || '').toLowerCase().includes(term)) {
          out.push({
            meetingId: m._id,
            meetingTitle: m.title,
            scheduledDate: m.scheduledDate,
            entityName: ent.name,
            resIndex: idx,
            ...r,
          });
        }
      });
    }
    return out;
  }

  @Post('meetings/:id/resolutions/:resIndex/convert-obligation')
  async convertResolutionToObligation(
    @Param('id') id: string,
    @Param('resIndex') resIndex: string,
    @Req() req: any,
  ) {
    const role = normalizeRole(req?.user?.role);
    if (isClientRole(role) || isExternalRole(role) || role === 'auditor') {
      throw new ForbiddenException('Permission denied.');
    }
    const meeting = await this.meetingModel.findById(id).exec();
    if (!meeting) throw new NotFoundException('Board meeting not found.');
    const resItem = meeting.resolutions[Number(resIndex)];
    if (!resItem) throw new NotFoundException('Resolution not found.');
    const ob = await this.obligationsService.createObligation({
      entityId: String(meeting.entityId),
      clientId: meeting.clientId ? String(meeting.clientId) : undefined,
      sourceType: 'board_resolution',
      sourceId: meeting._id,
      title: `Board Resolution: ${resItem.title}`,
      legalDeadline: resItem.dueDate || new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      ownerId: Types.ObjectId.isValid(req?.user?.userId) ? req.user.userId : undefined,
    });
    resItem.generatedObligationId = String(ob._id);
    await meeting.save();
    return { meeting, obligation: ob };
  }

  @Post('meetings/:id/esign')
  async sendForESignature(
    @Param('id') id: string,
    @Body() body: { status?: 'sent' | 'signed'; executedMinutesUrl?: string },
    @Req() req: any,
  ) {
    const role = normalizeRole(req?.user?.role);
    if (isClientRole(role) || isExternalRole(role) || role === 'auditor') {
      throw new ForbiddenException('Permission denied.');
    }
    const meeting = await this.meetingModel.findById(id).exec();
    if (!meeting) throw new NotFoundException('Board meeting not found.');
    meeting.eSignatureStatus = body.status || 'sent';
    if (body.executedMinutesUrl) {
      meeting.executedMinutesUrl = body.executedMinutesUrl;
    }
    return meeting.save();
  }

  @Patch('meetings/:id')
  async updateMeeting(@Param('id') id: string, @Body() dto: any, @Req() req: any) {
    const role = normalizeRole(req?.user?.role);
    if (isClientRole(role) || isExternalRole(role) || role === 'auditor') {
      throw new ForbiddenException('Only firm counsel or administrators can update board meetings.');
    }
    const meeting = await this.meetingModel.findById(id).exec();
    if (!meeting) throw new NotFoundException('Board meeting not found.');
    if (meeting.minutesStatus === 'locked') {
      throw new ForbiddenException('Minutes are locked and cannot be modified.');
    }
    if (dto.minutesStatus === 'locked') {
      if (!isAdminRole(role)) {
        throw new ForbiddenException('Only Administrators or Company Secretaries can lock minutes.');
      }
      dto.lockedAt = new Date();
    }
    return this.meetingModel.findByIdAndUpdate(id, dto, { new: true }).exec();
  }

  @Post('meetings/:id/resolutions/:resIndex/convert-task')
  async convertResolutionToTask(
    @Param('id') id: string,
    @Param('resIndex') resIndex: string,
    @Req() req: any,
  ) {
    const role = normalizeRole(req?.user?.role);
    if (isClientRole(role) || isExternalRole(role) || role === 'auditor') {
      throw new ForbiddenException('Only firm counsel or administrators can assign resolution tasks.');
    }
    const meeting = await this.meetingModel.findById(id).exec();
    if (!meeting) throw new NotFoundException('Board meeting not found.');
    const idx = Number(resIndex);
    const res = meeting.resolutions[idx];
    if (!res) throw new NotFoundException('Resolution not found.');

    const task = await this.taskModel.create({
      title: `Board Resolution: ${res.title}`,
      description: `Action item from ${meeting.title} (${new Date(meeting.scheduledDate).toDateString()}).`,
      dueDate: res.dueDate || new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      priority: 'high',
      status: 'pending',
      assignedTo: res.assignedToId && Types.ObjectId.isValid(res.assignedToId)
        ? new Types.ObjectId(res.assignedToId)
        : Types.ObjectId.isValid(req?.user?.userId)
          ? new Types.ObjectId(req.user.userId)
          : undefined,
    });

    res.generatedTaskId = String(task._id);
    res.status = 'assigned';
    await meeting.save();
    return { meeting, task };
  }
}
