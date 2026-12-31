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
import { Contract } from './schemas/contract.schema';
import { Entity } from '../entities/schemas/entity.schema';
import { ObligationsService } from '../obligations/obligations.service';
import { isClientRole, isExternalRole, normalizeRole } from '../auth/request-context';

@Controller('api/v1/contracts')
export class ContractsController {
  constructor(
    @InjectModel(Contract.name) private contractModel: Model<Contract>,
    @InjectModel(Entity.name) private entityModel: Model<Entity>,
    private readonly obligationsService: ObligationsService,
  ) {}

  @Get()
  async findAll(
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
    return this.contractModel
      .find(filter)
      .populate('entityId', 'name')
      .sort({ createdAt: -1 })
      .exec();
  }

  @Post()
  async create(@Body() dto: any, @Req() req: any) {
    const role = normalizeRole(req?.user?.role);
    if (isClientRole(role) || isExternalRole(role) || role === 'auditor') {
      throw new ForbiddenException('Only firm counsel or administrators can create contracts.');
    }
    const ent = Types.ObjectId.isValid(dto.entityId)
      ? await this.entityModel.findById(dto.entityId).select('clientId').exec()
      : null;
    return this.contractModel.create({
      ...dto,
      entityId: new Types.ObjectId(dto.entityId),
      clientId: ent?.clientId,
    });
  }

  @Post(':id/clauses')
  async addClause(@Param('id') id: string, @Body() clause: any, @Req() req: any) {
    const role = normalizeRole(req?.user?.role);
    if (isClientRole(role) || isExternalRole(role) || role === 'auditor') {
      throw new ForbiddenException('Permission denied.');
    }
    const contract = await this.contractModel.findById(id).exec();
    if (!contract) throw new NotFoundException('Contract not found.');
    contract.clauses.push(clause);
    if (clause.dueDate) {
      await this.obligationsService.createObligation({
        entityId: String(contract.entityId),
        clientId: contract.clientId ? String(contract.clientId) : undefined,
        engagementId: contract.engagementId ? String(contract.engagementId) : undefined,
        sourceType: 'contract',
        sourceId: contract._id,
        title: `[Contract Clause ${clause.clauseRef}] ${clause.obligationSummary}`,
        legalDeadline: clause.dueDate,
      });
    }
    return contract.save();
  }

  @Post(':id/defaults')
  async recordDefault(
    @Param('id') id: string,
    @Body() body: { noticeDate?: string; curePeriodDays: number; description: string },
    @Req() req: any,
  ) {
    const role = normalizeRole(req?.user?.role);
    if (isClientRole(role) || isExternalRole(role) || role === 'auditor') {
      throw new ForbiddenException('Permission denied.');
    }
    const contract = await this.contractModel.findById(id).exec();
    if (!contract) throw new NotFoundException('Contract not found.');
    const noticeDate = body.noticeDate ? new Date(body.noticeDate) : new Date();
    const days = Math.max(1, Number(body.curePeriodDays) || 14);
    const cureDeadline = new Date(noticeDate.getTime() + days * 24 * 60 * 60 * 1000);

    contract.defaults.push({
      noticeDate,
      curePeriodDays: days,
      cureDeadline,
      description: body.description,
      status: 'open',
    });
    contract.status = 'default_notice';
    await contract.save();

    await this.obligationsService.createObligation({
      entityId: String(contract.entityId),
      clientId: contract.clientId ? String(contract.clientId) : undefined,
      engagementId: contract.engagementId ? String(contract.engagementId) : undefined,
      sourceType: 'contract',
      sourceId: contract._id,
      title: `[Default Cure Deadline] ${contract.title}: ${body.description}`,
      legalDeadline: cureDeadline,
    });

    return contract;
  }

  @Post(':id/issues')
  async addIssue(@Param('id') id: string, @Body() issue: any, @Req() req: any) {
    const role = normalizeRole(req?.user?.role);
    if (isExternalRole(role) || role === 'auditor') {
      throw new ForbiddenException('Permission denied.');
    }
    const contract = await this.contractModel.findById(id).exec();
    if (!contract) throw new NotFoundException('Contract not found.');
    contract.issuesAndDecisions.push({
      ...issue,
      decidedBy: issue.decision ? req?.user?.email : undefined,
      decidedAt: issue.decision ? new Date() : undefined,
      status: issue.status || (issue.decision ? 'decided' : 'open'),
    });
    return contract.save();
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: any, @Req() req: any) {
    const role = normalizeRole(req?.user?.role);
    if (isClientRole(role) || isExternalRole(role) || role === 'auditor') {
      throw new ForbiddenException('Permission denied.');
    }
    return this.contractModel.findByIdAndUpdate(id, dto, { new: true }).exec();
  }

  @Post(':id/checklist')
  async addChecklistItem(@Param('id') id: string, @Body() item: any, @Req() req: any) {
    const role = normalizeRole(req?.user?.role);
    if (isClientRole(role) || isExternalRole(role) || role === 'auditor') {
      throw new ForbiddenException('Permission denied.');
    }
    const contract = await this.contractModel.findById(id).exec();
    if (!contract) throw new NotFoundException('Contract not found.');
    contract.transactionChecklist = [
      ...(contract.transactionChecklist || []),
      {
        title: item.title,
        phase: item.phase || contract.transactionPhase || 'due_diligence',
        dependency: item.dependency,
        owner: item.owner || req?.user?.email,
        status: item.status || 'pending',
      },
    ];
    return contract.save();
  }

  @Patch(':id/checklist/:itemIndex')
  async toggleChecklistItem(
    @Param('id') id: string,
    @Param('itemIndex') itemIndex: string,
    @Body() body: { status: string },
    @Req() req: any,
  ) {
    const role = normalizeRole(req?.user?.role);
    if (isClientRole(role) || isExternalRole(role) || role === 'auditor') {
      throw new ForbiddenException('Permission denied.');
    }
    const contract = await this.contractModel.findById(id).exec();
    if (!contract) throw new NotFoundException('Contract not found.');
    const idx = Number(itemIndex);
    if (!contract.transactionChecklist || !contract.transactionChecklist[idx]) {
      throw new NotFoundException('Checklist item not found.');
    }
    contract.transactionChecklist[idx].status = body.status || 'completed';
    return contract.save();
  }
}
