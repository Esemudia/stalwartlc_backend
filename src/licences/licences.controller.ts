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
import { LicencePermit } from './schemas/licence-permit.schema';
import { Entity } from '../entities/schemas/entity.schema';
import { ObligationsService } from '../obligations/obligations.service';
import { isClientRole, isExternalRole, normalizeRole } from '../auth/request-context';

@Controller('api/v1/licences')
export class LicencesController {
  constructor(
    @InjectModel(LicencePermit.name) private licenceModel: Model<LicencePermit>,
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

    return this.licenceModel
      .find(filter)
      .populate('entityId', 'name rcNumber')
      .sort({ expiryDate: 1 })
      .exec();
  }

  @Post()
  async create(@Body() dto: any, @Req() req: any) {
    const role = normalizeRole(req?.user?.role);
    if (isClientRole(role) || isExternalRole(role) || role === 'auditor') {
      throw new ForbiddenException('Only firm counsel or administrators can register licences.');
    }
    const ent = Types.ObjectId.isValid(dto.entityId)
      ? await this.entityModel.findById(dto.entityId).select('clientId').exec()
      : null;

    const expiryDate = new Date(dto.expiryDate);
    const renewalApplicationDeadline = dto.renewalApplicationDeadline
      ? new Date(dto.renewalApplicationDeadline)
      : new Date(expiryDate.getTime() - 90 * 24 * 60 * 60 * 1000);
    const internalPrepDate = dto.internalPrepDate
      ? new Date(dto.internalPrepDate)
      : new Date(renewalApplicationDeadline.getTime() - 30 * 24 * 60 * 60 * 1000);

    const created = await this.licenceModel.create({
      ...dto,
      entityId: new Types.ObjectId(dto.entityId),
      clientId: ent?.clientId,
      expiryDate,
      renewalApplicationDeadline,
      internalPrepDate,
    });

    // Generate distinct Preparation, Renewal Application, and Expiry obligations
    const ownerId = Types.ObjectId.isValid(req?.user?.userId) ? req.user.userId : undefined;
    await Promise.all([
      this.obligationsService.createObligation({
        entityId: String(created.entityId),
        clientId: created.clientId ? String(created.clientId) : undefined,
        sourceType: 'licence',
        sourceId: created._id,
        title: `[Prep] ${created.instrumentType}: ${created.title}`,
        legalDeadline: internalPrepDate,
        ownerId,
      }),
      this.obligationsService.createObligation({
        entityId: String(created.entityId),
        clientId: created.clientId ? String(created.clientId) : undefined,
        sourceType: 'licence',
        sourceId: created._id,
        title: `[Renewal Application] ${created.instrumentType}: ${created.title}`,
        legalDeadline: renewalApplicationDeadline,
        ownerId,
      }),
      this.obligationsService.createObligation({
        entityId: String(created.entityId),
        clientId: created.clientId ? String(created.clientId) : undefined,
        sourceType: 'licence',
        sourceId: created._id,
        title: `[Expiry] ${created.instrumentType}: ${created.title}`,
        legalDeadline: expiryDate,
        ownerId,
      }),
    ]);

    return created;
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: any, @Req() req: any) {
    const role = normalizeRole(req?.user?.role);
    if (isClientRole(role) || isExternalRole(role) || role === 'auditor') {
      throw new ForbiddenException('Only firm counsel or administrators can update licences.');
    }
    return this.licenceModel.findByIdAndUpdate(id, dto, { new: true }).exec();
  }
}
