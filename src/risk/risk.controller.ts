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
import { RiskItem } from './schemas/risk-item.schema';
import { Entity } from '../entities/schemas/entity.schema';
import { Obligation } from '../obligations/schemas/obligation.schema';
import { LicencePermit } from '../licences/schemas/licence-permit.schema';
import { Contract } from '../contracts/schemas/contract.schema';
import { Matter } from '../matters/schemas/matter.schema';
import { isClientRole, isExternalRole, normalizeRole } from '../auth/request-context';

@Controller('api/v1/risk')
export class RiskController {
  constructor(
    @InjectModel(RiskItem.name) private riskModel: Model<RiskItem>,
    @InjectModel(Entity.name) private entityModel: Model<Entity>,
    @InjectModel(Obligation.name) private obligationModel: Model<Obligation>,
    @InjectModel(LicencePermit.name) private licenceModel: Model<LicencePermit>,
    @InjectModel(Contract.name) private contractModel: Model<Contract>,
    @InjectModel(Matter.name) private matterModel: Model<Matter>,
  ) {}

  private computeRating(likelihood: number, impact: number): string {
    const score = likelihood * impact;
    if (score >= 16) return 'critical';
    if (score >= 10) return 'high';
    if (score >= 5) return 'medium';
    return 'low';
  }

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
    return this.riskModel.find(filter).populate('entityId', 'name').sort({ createdAt: -1 }).exec();
  }

  @Post()
  async create(@Body() dto: any, @Req() req: any) {
    const role = normalizeRole(req?.user?.role);
    if (isClientRole(role) || isExternalRole(role) || role === 'auditor') {
      throw new ForbiddenException('Only firm counsel or administrators can create risk items.');
    }
    const ent = Types.ObjectId.isValid(dto.entityId)
      ? await this.entityModel.findById(dto.entityId).select('clientId').exec()
      : null;
    const likelihood = Math.min(5, Math.max(1, Number(dto.likelihood) || 3));
    const impact = Math.min(5, Math.max(1, Number(dto.impact) || 3));
    return this.riskModel.create({
      ...dto,
      entityId: new Types.ObjectId(dto.entityId),
      clientId: ent?.clientId,
      likelihood,
      impact,
      rating: dto.rating || this.computeRating(likelihood, impact),
      reviewedBy: req?.user?.email,
    });
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: any, @Req() req: any) {
    const role = normalizeRole(req?.user?.role);
    if (isClientRole(role) || isExternalRole(role) || role === 'auditor') {
      throw new ForbiddenException('Only firm counsel or administrators can update risk items.');
    }
    return this.riskModel.findByIdAndUpdate(id, dto, { new: true }).exec();
  }

  @Get('executive-summary')
  async executiveSummary(
    @Req() req: any,
    @Query('entityId') entityId?: string,
    @Query('clientId') clientId?: string,
  ) {
    const authUser = req?.user;
    const role = normalizeRole(authUser?.role);
    if (isExternalRole(role)) {
      return {
        entitiesCount: 0,
        activeMattersCount: 0,
        obligations: { total: 0, overdue: 0, dueSoon: 0, completed: 0 },
        licences: { total: 0, expiringSoon: 0 },
        contracts: { total: 0, inDefault: 0 },
        risks: { total: 0, criticalOrHigh: 0 },
      };
    }

    const scope: any = {};
    const targetClientId =
      isClientRole(role) && authUser?.clientId
        ? authUser.clientId
        : clientId && Types.ObjectId.isValid(clientId)
          ? clientId
          : undefined;
    if (targetClientId) {
      scope.clientId = new Types.ObjectId(targetClientId);
    }
    if (entityId && Types.ObjectId.isValid(entityId)) {
      scope.entityId = new Types.ObjectId(entityId);
    }

    const [entitiesCount, activeMattersCount, obligations, licences, contracts, risks] =
      await Promise.all([
        this.entityModel.countDocuments(targetClientId ? { clientId: new Types.ObjectId(targetClientId) } : {}).exec(),
        this.matterModel.countDocuments({
          ...(targetClientId ? { clientId: new Types.ObjectId(targetClientId) } : {}),
          status: { $not: /^archived$/i },
        }).exec(),
        this.obligationModel.find(scope).select('status dataConfidence').exec(),
        this.licenceModel.find(scope).select('expiryDate status').exec(),
        this.contractModel.find(scope).select('status').exec(),
        this.riskModel.find(scope).select('rating status dataConfidence').exec(),
      ]);

    const now = Date.now();
    const in90Days = now + 90 * 24 * 60 * 60 * 1000;

    return {
      entitiesCount,
      activeMattersCount,
      obligations: {
        total: obligations.length,
        overdue: obligations.filter((o) => o.status === 'overdue').length,
        dueSoon: obligations.filter((o) => o.status === 'due_soon').length,
        completed: obligations.filter((o) => o.status === 'completed').length,
      },
      licences: {
        total: licences.length,
        expiringSoon: licences.filter((l) => new Date(l.expiryDate).getTime() <= in90Days && l.status !== 'expired').length,
      },
      contracts: {
        total: contracts.length,
        inDefault: contracts.filter((c) => c.status === 'default_notice').length,
      },
      risks: {
        total: risks.length,
        criticalOrHigh: risks.filter((r) => ['critical', 'high'].includes(r.rating) && r.status !== 'closed').length,
      },
    };
  }

  @Get('export-report')
  async exportReport(@Req() req: any, @Query('entityId') entityId?: string) {
    const authUser = req?.user;
    const role = normalizeRole(authUser?.role);
    if (isExternalRole(role)) {
      throw new ForbiddenException('External partners cannot export firm compliance reports.');
    }
    const scope: any = {};
    if (isClientRole(role) && authUser?.clientId) {
      scope.clientId = new Types.ObjectId(authUser.clientId);
    }
    if (entityId && Types.ObjectId.isValid(entityId)) {
      scope.entityId = new Types.ObjectId(entityId);
    }

    const [obligations, licences, contracts, risks] = await Promise.all([
      this.obligationModel.find(scope).populate('entityId', 'name').sort({ legalDeadline: 1 }).exec(),
      this.licenceModel.find(scope).populate('entityId', 'name').sort({ expiryDate: 1 }).exec(),
      this.contractModel.find(scope).populate('entityId', 'name').sort({ createdAt: -1 }).exec(),
      this.riskModel.find(scope).populate('entityId', 'name').sort({ createdAt: -1 }).exec(),
    ]);

    return {
      generatedAt: new Date().toISOString(),
      preparedBy: 'Stalwart Law Consult',
      disclaimer:
        'Verified records have been independently validated by Stalwart Law Consult; client-supplied records await verification.',
      verifiedObligations: obligations.filter((o) => (o.dataConfidence || 'verified') === 'verified'),
      clientSuppliedObligations: obligations.filter((o) => o.dataConfidence === 'client_supplied'),
      licences,
      contracts,
      verifiedRisks: risks.filter((r) => (r.dataConfidence || 'verified') === 'verified'),
      clientSuppliedRisks: risks.filter((r) => r.dataConfidence === 'client_supplied'),
    };
  }
}
