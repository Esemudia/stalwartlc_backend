import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Obligation, ObligationSchema } from './schemas/obligation.schema';
import { Regulator, RegulatorSchema } from './schemas/regulator.schema';
import { ObligationRule, ObligationRuleSchema } from './schemas/obligation-rule.schema';
import { ObligationsService } from './obligations.service';
import { ObligationsController } from './obligations.controller';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Obligation.name, schema: ObligationSchema },
      { name: Regulator.name, schema: RegulatorSchema },
      { name: ObligationRule.name, schema: ObligationRuleSchema },
    ]),
    NotificationsModule,
  ],
  providers: [ObligationsService],
  controllers: [ObligationsController],
  exports: [MongooseModule, ObligationsService],
})
export class ObligationsModule {}
