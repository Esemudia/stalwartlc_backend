import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Workstream, WorkstreamSchema } from './schemas/workstream.schema';
import { WorkstreamsController } from './workstreams.controller';
import { Matter, MatterSchema } from '../matters/schemas/matter.schema';
import { Task, TaskSchema } from '../tasks/schemas/task.schema';
import { Event, EventSchema } from '../events/schemas/event.schema';
import { User, UserSchema } from '../users/schemas/user.schema';
import { ExternalInvitation, ExternalInvitationSchema } from '../external-organisations/schemas/external-invitation.schema';
import { AuditLog, AuditLogSchema } from '../audit/schemas/auditlog.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Workstream.name, schema: WorkstreamSchema },
      { name: Matter.name, schema: MatterSchema },
      { name: Task.name, schema: TaskSchema },
      { name: Event.name, schema: EventSchema },
      { name: User.name, schema: UserSchema },
      { name: ExternalInvitation.name, schema: ExternalInvitationSchema },
      { name: AuditLog.name, schema: AuditLogSchema },
    ]),
  ],
  controllers: [WorkstreamsController],
  exports: [MongooseModule],
})
export class WorkstreamsModule {}
