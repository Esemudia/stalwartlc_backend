import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Client, ClientSchema } from './schemas/client.schema';
import { ClientsController } from './clients.controller';
import { CommunicationsModule } from '../communications/communications.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Client.name, schema: ClientSchema }]),
    CommunicationsModule,
  ],
  providers: [],
  controllers: [ClientsController],
  exports: [MongooseModule],
})
export class ClientsModule { }