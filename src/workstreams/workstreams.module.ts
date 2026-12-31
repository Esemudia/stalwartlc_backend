import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Workstream, WorkstreamSchema } from './schemas/workstream.schema';
import { WorkstreamsController } from './workstreams.controller';
import { Matter, MatterSchema } from '../matters/schemas/matter.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Workstream.name, schema: WorkstreamSchema },
      { name: Matter.name, schema: MatterSchema },
    ]),
  ],
  controllers: [WorkstreamsController],
  exports: [MongooseModule],
})
export class WorkstreamsModule {}
