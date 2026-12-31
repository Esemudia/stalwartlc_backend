import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Contract, ContractSchema } from './schemas/contract.schema';
import { ContractsController } from './contracts.controller';
import { Entity, EntitySchema } from '../entities/schemas/entity.schema';
import { ObligationsModule } from '../obligations/obligations.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Contract.name, schema: ContractSchema },
      { name: Entity.name, schema: EntitySchema },
    ]),
    ObligationsModule,
  ],
  controllers: [ContractsController],
  exports: [MongooseModule],
})
export class ContractsModule {}
