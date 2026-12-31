import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Entity, EntitySchema } from './schemas/entity.schema';
import { EntitiesController } from './entities.controller';
import { EntitiesService } from './entities.service';
import { Client, ClientSchema } from '../clients/schemas/client.schema';
import { Matter, MatterSchema } from '../matters/schemas/matter.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Entity.name, schema: EntitySchema },
      { name: Client.name, schema: ClientSchema },
      { name: Matter.name, schema: MatterSchema },
    ]),
  ],
  controllers: [EntitiesController],
  providers: [EntitiesService],
  exports: [MongooseModule, EntitiesService],
})
export class EntitiesModule {}
