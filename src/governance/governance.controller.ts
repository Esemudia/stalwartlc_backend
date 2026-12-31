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
import { StatutoryRegister } from './schemas/statutory-register.schema';
import { CorporateEvent } from './schemas/corporate-event.schema';
import { BoardMeeting } from './schemas/board-meeting.schema';
import { ObligationsService } from '../obligations/obligations.service';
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
    return reg.save();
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
    const clientId = await this.resolveClientId(dto.entityId);
    const attendees = Array.isArray(dto.attendees) ? dto.attendees : [];
    const presentCount = attendees.filter((a: any) => a.present).length;
    const quorumRequired = Number(dto.quorumRequired) || 2;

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
