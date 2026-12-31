import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Approval, ApprovalSchema } from './schemas/approval.schema';
import { ApprovalsController } from './approvals.controller';
import { WorkflowApprovalService } from './workflow-approval.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Approval.name, schema: ApprovalSchema }]),
  ],
  providers: [WorkflowApprovalService],
  controllers: [ApprovalsController],
  exports: [MongooseModule, WorkflowApprovalService],
})
export class ApprovalsModule {}
