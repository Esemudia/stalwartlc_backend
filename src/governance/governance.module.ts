import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { StatutoryRegister, StatutoryRegisterSchema } from './schemas/statutory-register.schema';
import { CorporateEvent, CorporateEventSchema } from './schemas/corporate-event.schema';
import { BoardMeeting, BoardMeetingSchema } from './schemas/board-meeting.schema';
import { GovernanceController } from './governance.controller';
import { ObligationsModule } from '../obligations/obligations.module';
import { ApprovalsModule } from '../approvals/approvals.module';
import { Task, TaskSchema } from '../tasks/schemas/task.schema';
import { Entity, EntitySchema } from '../entities/schemas/entity.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: StatutoryRegister.name, schema: StatutoryRegisterSchema },
      { name: CorporateEvent.name, schema: CorporateEventSchema },
      { name: BoardMeeting.name, schema: BoardMeetingSchema },
      { name: Task.name, schema: TaskSchema },
      { name: Entity.name, schema: EntitySchema },
    ]),
    ObligationsModule,
    ApprovalsModule,
  ],
  controllers: [GovernanceController],
  exports: [MongooseModule],
})
export class GovernanceModule {}
