import { Controller, Get, Post, Body, Patch, Param, Delete, Query, Req } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Approval } from './schemas/approval.schema';
import { WorkflowApprovalService } from './workflow-approval.service';

@Controller('api/v1/approvals')
export class ApprovalsController {
  constructor(
    @InjectModel(Approval.name) private readonly model: Model<Approval>,
    private readonly workflowApprovalService: WorkflowApprovalService,
  ) {}

  @Post()
  async create(@Body() createDto: any, @Req() req: any) {
    return this.workflowApprovalService.submitApproval({
      ...createDto,
      requestedBy: createDto.requestedBy || req?.user?.userId,
    });
  }

  @Post(':id/decide')
  async decide(
    @Param('id') id: string,
    @Body() body: { decision: 'approved' | 'rejected'; decisionNotes?: string },
    @Req() req: any,
  ) {
    return this.workflowApprovalService.decideApproval(
      id,
      req?.user?.userId,
      req?.user?.role,
      body.decision,
      body.decisionNotes,
    );
  }

  @Get()
  async findAll(
    @Query('status') status?: string,
    @Query('sourceType') sourceType?: string,
    @Query('entityId') entityId?: string,
  ) {
    return this.workflowApprovalService.listApprovals({ status, sourceType, entityId });
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return await this.model.findById(id).exec();
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateDto: any) {
    return await this.model.findByIdAndUpdate(id, updateDto, { new: true }).exec();
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return await this.model.findByIdAndDelete(id).exec();
  }
}
