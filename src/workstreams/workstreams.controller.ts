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
import { isAdminRole, isClientRole, isExternalRole, normalizeRole } from '../auth/request-context';

@Controller('api/v1/workstreams')
export class WorkstreamsController {
  constructor(
    @InjectModel(Workstream.name) private workstreamModel: Model<Workstream>,
    @InjectModel(Matter.name) private matterModel: Model<Matter>,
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
      .populate('organisationId', 'name jurisdiction')
      .populate('engagementId', 'matterNumber title')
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
