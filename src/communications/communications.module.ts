import { CommunicationsController } from './communications.controller';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Message, MessageSchema } from './schemas/message.schema';
import { User, UserSchema } from '../users/schemas/user.schema';
import { Matter, MatterSchema } from '../matters/schemas/matter.schema';
import { Client, ClientSchema } from '../clients/schemas/client.schema';
import { AuditLog, AuditLogSchema } from '../audit/schemas/auditlog.schema';
import { Event, EventSchema } from '../events/schemas/event.schema';
import { ChatGateway } from './chat.gateway';
import { EmailService } from './email.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Message.name, schema: MessageSchema },
      { name: User.name, schema: UserSchema },
      { name: Matter.name, schema: MatterSchema },
      { name: Client.name, schema: ClientSchema },
      { name: AuditLog.name, schema: AuditLogSchema },
      { name: Event.name, schema: EventSchema },
    ])
  ],
  providers: [ChatGateway, EmailService],
  controllers: [CommunicationsController],
  exports: [MongooseModule, ChatGateway, EmailService],
})
export class CommunicationsModule {}