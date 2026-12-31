import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Obligation, ObligationSchema } from './schemas/obligation.schema';
import { Regulator, RegulatorSchema } from './schemas/regulator.schema';
import { ObligationRule, ObligationRuleSchema } from './schemas/obligation-rule.schema';
import {
  RegulatoryCorrespondence,
  RegulatoryCorrespondenceSchema,
} from './schemas/regulatory-correspondence.schema';
import { Task, TaskSchema } from '../tasks/schemas/task.schema';
import { Entity, EntitySchema } from '../entities/schemas/entity.schema';
import { ObligationsService } from './obligations.service';
import { ObligationsController } from './obligations.controller';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Obligation.name, schema: ObligationSchema },
      { name: Regulator.name, schema: RegulatorSchema },
      { name: ObligationRule.name, schema: ObligationRuleSchema },
      { name: RegulatoryCorrespondence.name, schema: RegulatoryCorrespondenceSchema },
      { name: Task.name, schema: TaskSchema },
      { name: Entity.name, schema: EntitySchema },
    ]),
    NotificationsModule,
  ],
  providers: [ObligationsService],
  controllers: [ObligationsController],
  exports: [MongooseModule, ObligationsService],
})
export class ObligationsModule {}
