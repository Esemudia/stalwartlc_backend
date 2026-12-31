import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  Req,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Entity } from './schemas/entity.schema';
import { EntitiesService } from './entities.service';
import {
  isAdminRole,
  isClientRole,
  isExternalRole,
  isSuperAdminRole,
  normalizeRole,
} from '../auth/request-context';

@Controller('api/v1/entities')
export class EntitiesController {
  constructor(
    @InjectModel(Entity.name) private readonly entityModel: Model<Entity>,
    private readonly entitiesService: EntitiesService,
  ) { }

  @Post('migrate-defaults')
  async migrateDefaults(@Req() req: any) {
    if (!isAdminRole(req?.user?.role)) {
      throw new ForbiddenException('Only administrators can trigger entity migration.');
    }
    return this.entitiesService.migrateDefaults();
  }

  @Get()
  async findAll(@Req() req: any, @Query('clientId') clientId?: string) {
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

    return this.entityModel.find(filter).sort({ isPrimary: -1, createdAt: -1 }).exec();
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Req() req: any) {
    const entity = await this.entityModel.findById(id).exec();
    if (!entity) throw new NotFoundException('Entity not found.');

    const authUser = req?.user;
    const role = normalizeRole(authUser?.role);
    if (isExternalRole(role)) {
      throw new ForbiddenException('External partners cannot view corporate entity profiles.');
    }
    if (isClientRole(role) && authUser?.clientId && String(entity.clientId) !== authUser.clientId) {
      throw new ForbiddenException('You can only access entities belonging to your organisation.');
    }
    return entity;
  }

  @Post()
  async create(@Body() dto: any, @Req() req: any) {
    const role = normalizeRole(req?.user?.role);
    if (isClientRole(role) || isExternalRole(role) || role === 'auditor') {
      throw new ForbiddenException('Only firm counsel or administrators can create entities.');
    }
    const payload = { ...dto };
    if (payload.clientId && Types.ObjectId.isValid(payload.clientId)) {
      payload.clientId = new Types.ObjectId(payload.clientId);
    }
    if (req?.user?.userId && Types.ObjectId.isValid(req.user.userId)) {
      payload.createdBy = new Types.ObjectId(req.user.userId);
    }
    const created = new this.entityModel(payload);
    return created.save();
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: any, @Req() req: any) {
    const role = normalizeRole(req?.user?.role);
    if (isClientRole(role) || isExternalRole(role) || role === 'auditor') {
      throw new ForbiddenException('Only firm counsel or administrators can update entities.');
    }
    const updated = await this.entityModel.findByIdAndUpdate(id, dto, { new: true }).exec();
    if (!updated) throw new NotFoundException('Entity not found.');
    return updated;
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @Req() req: any) {
    if (!isSuperAdminRole(req?.user?.role)) {
      throw new ForbiddenException('Only Super Administrators can delete entities.');
    }
    return this.entityModel.findByIdAndDelete(id).exec();
  }
}
