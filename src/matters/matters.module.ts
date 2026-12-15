import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Matter, MatterSchema } from './schemas/matter.schema';
import { MattersController } from './matters.controller';
import { User, UserSchema } from '../users/schemas/user.schema';
import { Client, ClientSchema } from '../clients/schemas/client.schema';
import { AppDocument, AppDocumentSchema } from '../documents/schemas/document.schema';
import { Invoice, InvoiceSchema } from '../invoices/schemas/invoice.schema';
import { Event, EventSchema } from '../events/schemas/event.schema';
import { Message, MessageSchema } from '../communications/schemas/message.schema';
import { AuditLog, AuditLogSchema } from '../audit/schemas/auditlog.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Matter.name, schema: MatterSchema },
      { name: User.name, schema: UserSchema },
      { name: Client.name, schema: ClientSchema },
      { name: AppDocument.name, schema: AppDocumentSchema },
      { name: Invoice.name, schema: InvoiceSchema },
      { name: Event.name, schema: EventSchema },
      { name: Message.name, schema: MessageSchema },
      { name: AuditLog.name, schema: AuditLogSchema },
    ])
  ],
  providers: [],
  controllers: [MattersController],
  exports: [MongooseModule],
})
export class MattersModule { }