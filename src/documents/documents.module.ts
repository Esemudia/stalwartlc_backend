import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AppDocument, AppDocumentSchema } from './schemas/document.schema';
import {
  DocumentAlterationRequest,
  DocumentAlterationRequestSchema,
} from './schemas/document-alteration-request.schema';
import { DocumentsController } from './documents.controller';
import { Matter, MatterSchema } from '../matters/schemas/matter.schema';
import { User, UserSchema } from '../users/schemas/user.schema';
import { AuditLog, AuditLogSchema } from '../audit/schemas/auditlog.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: AppDocument.name, schema: AppDocumentSchema },
      { name: DocumentAlterationRequest.name, schema: DocumentAlterationRequestSchema },
      { name: Matter.name, schema: MatterSchema },
      { name: User.name, schema: UserSchema },
      { name: AuditLog.name, schema: AuditLogSchema },
    ])
  ],
  providers: [],
  controllers: [DocumentsController],
  exports: [MongooseModule],
})
export class DocumentsModule { }