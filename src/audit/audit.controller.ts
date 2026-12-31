import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Req,
  Query,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { AuditLog } from './schemas/auditlog.schema';
import { isAdminRole, isSuperAdminRole, normalizeRole } from '../auth/request-context';

@Controller('api/v1/audit')
export class AuditController {
  constructor(@InjectModel(AuditLog.name) private readonly model: Model<AuditLog>) {}

  @Post()
  async create(@Body() createDto: any, @Req() req: any) {
    const payload = { ...createDto };
    if (!payload.userId && req?.user?.userId && Types.ObjectId.isValid(req.user.userId)) {
      payload.userId = new Types.ObjectId(req.user.userId);
    }
    const created = new this.model(payload);
    return await created.save();
  }

  @Get()
  async findAll(
    @Req() req: any,
    @Query('crossBorderOnly') crossBorderOnly?: string,
    @Query('limit') limit?: string,
  ) {
    const role = normalizeRole(req?.user?.role);
    if (!isAdminRole(role) && role !== 'auditor') {
      throw new ForbiddenException('Only administrators and auditors can inspect audit logs.');
    }
    const filter: any = {};
    if (crossBorderOnly === 'true') {
      filter.isCrossBorder = true;
    }
    const max = Math.min(500, Math.max(10, Number(limit) || 150));
    return await this.model.find(filter).sort({ createdAt: -1 }).limit(max).exec();
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Req() req: any) {
    const role = normalizeRole(req?.user?.role);
    if (!isAdminRole(role) && role !== 'auditor') {
      throw new ForbiddenException('Access denied.');
    }
    return await this.model.findById(id).exec();
  }

  @Patch(':id')
  async update(@Param('id') _id: string, @Body() _updateDto: any) {
    throw new ForbiddenException('Audit logs are immutable and cannot be modified.');
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @Req() req: any) {
    if (!isSuperAdminRole(req?.user?.role)) {
      throw new ForbiddenException('Audit logs are immutable.');
    }
    return await this.model.findByIdAndDelete(id).exec();
  }
}
