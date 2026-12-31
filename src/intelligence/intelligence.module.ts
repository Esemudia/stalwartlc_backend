import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { RegulatoryUpdate, RegulatoryUpdateSchema } from './schemas/regulatory-update.schema';
import { IntelligenceController } from './intelligence.controller';
import { ObligationRule, ObligationRuleSchema } from '../obligations/schemas/obligation-rule.schema';
import { Obligation, ObligationSchema } from '../obligations/schemas/obligation.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: RegulatoryUpdate.name, schema: RegulatoryUpdateSchema },
      { name: ObligationRule.name, schema: ObligationRuleSchema },
      { name: Obligation.name, schema: ObligationSchema },
    ]),
  ],
  controllers: [IntelligenceController],
  exports: [MongooseModule],
})
export class IntelligenceModule {}
