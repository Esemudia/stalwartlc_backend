import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  ExternalOrganisation,
  ExternalOrganisationSchema,
} from './schemas/external-organisation.schema';
import {
  ExternalInvitation,
  ExternalInvitationSchema,
} from './schemas/external-invitation.schema';
import { ExternalOrganisationsController } from './external-organisations.controller';
import { User, UserSchema } from '../users/schemas/user.schema';
import { Matter, MatterSchema } from '../matters/schemas/matter.schema';
import { AuditLog, AuditLogSchema } from '../audit/schemas/auditlog.schema';
import { CommunicationsModule } from '../communications/communications.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: ExternalOrganisation.name, schema: ExternalOrganisationSchema },
      { name: ExternalInvitation.name, schema: ExternalInvitationSchema },
      { name: User.name, schema: UserSchema },
      { name: Matter.name, schema: MatterSchema },
      { name: AuditLog.name, schema: AuditLogSchema },
    ]),
    CommunicationsModule,
    AuthModule,
  ],
  controllers: [ExternalOrganisationsController],
  exports: [MongooseModule],
})
export class ExternalOrganisationsModule {}
