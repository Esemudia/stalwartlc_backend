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
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Obligation } from './schemas/obligation.schema';
import { Regulator } from './schemas/regulator.schema';
import { ObligationRule } from './schemas/obligation-rule.schema';
import { RegulatoryCorrespondence } from './schemas/regulatory-correspondence.schema';
import { ObligationsService } from './obligations.service';
import { isAdminRole, isClientRole, isExternalRole, normalizeRole } from '../auth/request-context';

@Controller('api/v1/obligations')
export class ObligationsController {
  constructor(
    @InjectModel(Obligation.name) private readonly obligationModel: Model<Obligation>,
    @InjectModel(Regulator.name) private readonly regulatorModel: Model<Regulator>,
    @InjectModel(ObligationRule.name) private readonly ruleModel: Model<ObligationRule>,
    @InjectModel(RegulatoryCorrespondence.name)
    private readonly correspondenceModel: Model<RegulatoryCorrespondence>,
    private readonly obligationsService: ObligationsService,
  ) {}

  @Get('regulators')
  async listRegulators() {
    return this.regulatorModel.find().sort({ name: 1 }).exec();
  }

  @Post('regulators')
  async createRegulator(@Body() dto: any, @Req() req: any) {
    if (!isAdminRole(req?.user?.role)) {
      throw new ForbiddenException('Only administrators can configure regulators.');
    }
    return this.regulatorModel.create(dto);
  }

  @Get('rules')
  async listRules() {
    return this.ruleModel.find().populate('regulatorId', 'name jurisdiction').sort({ title: 1 }).exec();
  }

  @Post('rules')
  async createRule(@Body() dto: any, @Req() req: any) {
    if (!isAdminRole(req?.user?.role)) {
      throw new ForbiddenException('Only administrators can configure obligation rules.');
    }
    return this.ruleModel.create(dto);
  }

  @Get()
  async findAll(
    @Req() req: any,
    @Query('entityId') entityId?: string,
    @Query('clientId') clientId?: string,
    @Query('status') status?: string,
  ) {
    const authUser = req?.user;
    const role = normalizeRole(authUser?.role);
    if (isExternalRole(role)) {
      return [];
    }

    const filter: any = {};
    if (isClientRole(role) && authUser?.clientId) {
      filter.clientId = new Types.ObjectId(authUser.clientId);
    } else if (clientId && Types.ObjectId.isValid(clientId)) {
      filter.clientId = new Types.ObjectId(clientId);
    }
    if (entityId && Types.ObjectId.isValid(entityId)) {
      filter.entityId = new Types.ObjectId(entityId);
    }
    if (status) {
      filter.status = status;
    }

    return this.obligationModel
      .find(filter)
      .populate('entityId', 'name rcNumber')
      .populate('regulatorId', 'name')
      .sort({ legalDeadline: 1 })
      .exec();
  }

  @Post()
  async create(@Body() dto: any, @Req() req: any) {
    const role = normalizeRole(req?.user?.role);
    if (isClientRole(role) || isExternalRole(role) || role === 'auditor') {
      throw new ForbiddenException('Only firm counsel or administrators can create obligations.');
    }
    return this.obligationsService.createObligation(dto);
  }

  @Patch(':id/extend')
  async extend(
    @Param('id') id: string,
    @Body() body: { newDeadline: string; reason: string },
    @Req() req: any,
  ) {
    const role = normalizeRole(req?.user?.role);
    if (isClientRole(role) || isExternalRole(role) || role === 'auditor') {
      throw new ForbiddenException('Only firm counsel or administrators can extend deadlines.');
    }
    return this.obligationsService.extendObligation(
      id,
      body.newDeadline,
      body.reason,
      req?.user?.email || 'Administrator',
    );
  }

  @Post(':id/close')
  async close(
    @Param('id') id: string,
    @Body() body: { evidenceDocIds?: string[]; closureNotes?: string; overrideWithoutEvidence?: boolean },
    @Req() req: any,
  ) {
    const role = normalizeRole(req?.user?.role);
    if (isClientRole(role) || isExternalRole(role) || role === 'auditor') {
      throw new ForbiddenException('Only firm counsel or administrators can close obligations.');
    }
    return this.obligationsService.closeWithEvidence(
      id,
      body.evidenceDocIds || [],
      body.closureNotes,
      Boolean(body.overrideWithoutEvidence && isAdminRole(role)),
    );
  }

  @Patch(':id/workflow')
  async advanceWorkflow(
    @Param('id') id: string,
    @Body() body: { workflowStage: string; filingDetails?: any },
    @Req() req: any,
  ) {
    const role = normalizeRole(req?.user?.role);
    if (isClientRole(role) || isExternalRole(role) || role === 'auditor') {
      throw new ForbiddenException('Only firm counsel or administrators can update workflow.');
    }
    return this.obligationsService.advanceWorkflow(
      id,
      body.workflowStage,
      req?.user?.email || 'Counsel',
      body.filingDetails,
    );
  }

  @Get('correspondence')
  async listCorrespondence(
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
    return this.correspondenceModel
      .find(filter)
      .populate('entityId', 'name')
      .populate('regulatorId', 'name')
      .sort({ receivedDate: -1 })
      .exec();
  }

  @Post('correspondence')
  async createCorrespondence(@Body() dto: any, @Req() req: any) {
    const role = normalizeRole(req?.user?.role);
    if (isClientRole(role) || isExternalRole(role) || role === 'auditor') {
      throw new ForbiddenException('Only firm counsel or administrators can log correspondence.');
    }
    return this.obligationsService.recordCorrespondence(dto, req?.user?.userId);
  }
}
