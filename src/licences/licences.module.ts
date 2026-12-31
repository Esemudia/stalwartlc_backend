import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { LicencePermit, LicencePermitSchema } from './schemas/licence-permit.schema';
import { LicencesController } from './licences.controller';
import { Entity, EntitySchema } from '../entities/schemas/entity.schema';
import { ObligationsModule } from '../obligations/obligations.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: LicencePermit.name, schema: LicencePermitSchema },
      { name: Entity.name, schema: EntitySchema },
    ]),
    ObligationsModule,
  ],
  controllers: [LicencesController],
  exports: [MongooseModule],
})
export class LicencesModule {}
