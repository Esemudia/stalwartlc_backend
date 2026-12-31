import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { RiskItem, RiskItemSchema } from './schemas/risk-item.schema';
import { RiskController } from './risk.controller';
import { Entity, EntitySchema } from '../entities/schemas/entity.schema';
import { Obligation, ObligationSchema } from '../obligations/schemas/obligation.schema';
import { LicencePermit, LicencePermitSchema } from '../licences/schemas/licence-permit.schema';
import { Contract, ContractSchema } from '../contracts/schemas/contract.schema';
import { Matter, MatterSchema } from '../matters/schemas/matter.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: RiskItem.name, schema: RiskItemSchema },
      { name: Entity.name, schema: EntitySchema },
      { name: Obligation.name, schema: ObligationSchema },
      { name: LicencePermit.name, schema: LicencePermitSchema },
      { name: Contract.name, schema: ContractSchema },
      { name: Matter.name, schema: MatterSchema },
    ]),
  ],
  controllers: [RiskController],
  exports: [MongooseModule],
})
export class RiskModule {}
