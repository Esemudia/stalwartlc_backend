import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Req,
  BadRequestException,
  ForbiddenException,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import * as crypto from 'crypto';
import * as bcrypt from 'bcrypt';
import { ExternalOrganisation } from './schemas/external-organisation.schema';
import { ExternalInvitation } from './schemas/external-invitation.schema';
import { User } from '../users/schemas/user.schema';
import { Matter } from '../matters/schemas/matter.schema';
import { AuditLog } from '../audit/schemas/auditlog.schema';
import { EmailService } from '../communications/email.service';
import { AuthService } from '../auth/auth.service';
import { Public } from '../auth/public.decorator';
import { isAdminRole } from '../auth/request-context';

@Controller('api/v1/external-organisations')
export class ExternalOrganisationsController {
  private readonly logger = new Logger(ExternalOrganisationsController.name);

  constructor(
    @InjectModel(ExternalOrganisation.name)
    private orgModel: Model<ExternalOrganisation>,
    @InjectModel(ExternalInvitation.name)
    private inviteModel: Model<ExternalInvitation>,
    @InjectModel(User.name) private userModel: Model<User>,
    @InjectModel(Matter.name) private matterModel: Model<Matter>,
    @InjectModel(AuditLog.name) private auditLogModel: Model<AuditLog>,
    private emailService: EmailService,
    private authService: AuthService,
  ) {}

  private hashToken(token: string): string {
    return crypto.createHash('sha256').update(token.trim()).digest('hex');
  }

  @Get()
  async findAll(@Req() req: any) {
    if (!isAdminRole(req?.user?.role) && req?.user?.role !== 'lawyer') {
      throw new ForbiddenException('Access restricted to firm staff and administrators.');
    }
    return this.orgModel.find().sort({ createdAt: -1 }).exec();
  }

  @Post()
  async create(@Body() dto: any, @Req() req: any) {
    if (!isAdminRole(req?.user?.role)) {
      throw new ForbiddenException('Only administrators can register external organisations.');
    }
    const jurisdiction = (dto.jurisdiction || 'Nigeria').trim();
    const isCrossBorder =
      dto.isCrossBorder !== undefined
        ? Boolean(dto.isCrossBorder)
        : jurisdiction.toLowerCase() !== 'nigeria';

    const created = await this.orgModel.create({
      ...dto,
      jurisdiction,
      isCrossBorder,
      createdBy: Types.ObjectId.isValid(req?.user?.userId)
        ? new Types.ObjectId(req.user.userId)
        : undefined,
    });

    if (Types.ObjectId.isValid(req?.user?.userId)) {
      await this.auditLogModel.create({
        userId: new Types.ObjectId(req.user.userId),
        action: 'external_organisation_created',
        entityType: 'ExternalOrganisation',
        entityId: created._id,
        metadata: {
          name: created.name,
          jurisdiction,
          isCrossBorder,
          ndpa2023Logged: isCrossBorder,
        },
      });
    }

    return created;
  }

  @Get('invitations')
  async listInvitations(@Req() req: any) {
    if (!isAdminRole(req?.user?.role)) {
      throw new ForbiddenException('Only administrators can view external invitations.');
    }
    return this.inviteModel
      .find()
      .populate('organisationId', 'name jurisdiction isCrossBorder status')
      .sort({ createdAt: -1 })
      .exec();
  }

  @Post(':id/invite')
  async createInvitation(
    @Param('id') orgId: string,
    @Body()
    dto: {
      email: string;
      firstName?: string;
      lastName?: string;
      role?: 'external_partner' | 'external_adviser' | 'auditor';
      assignedMatterIds?: string[];
      inviteExpiryHours?: number;
      accessExpiresAt?: string;
    },
    @Req() req: any,
  ) {
    if (!isAdminRole(req?.user?.role)) {
      throw new ForbiddenException('Only administrators can send external invitations.');
    }
    const org = await this.orgModel.findById(orgId).exec();
    if (!org || org.status !== 'active') {
      throw new NotFoundException('Active external organisation not found.');
    }

    const email = (dto?.email || '').trim().toLowerCase();
    if (!email) {
      throw new BadRequestException('Invitee email address is required.');
    }

    const rawToken = crypto.randomBytes(24).toString('hex');
    const tokenHash = this.hashToken(rawToken);
    const hours = Math.max(1, Math.min(720, Number(dto.inviteExpiryHours) || 72));
    const expiresAt = new Date(Date.now() + hours * 60 * 60 * 1000);
    const accessExpiresAt = dto.accessExpiresAt ? new Date(dto.accessExpiresAt) : undefined;

    const assignedMatterIds = (dto.assignedMatterIds || [])
      .filter((id) => Types.ObjectId.isValid(id))
      .map((id) => new Types.ObjectId(id));

    if (assignedMatterIds.length > 0) {
      await this.matterModel.updateMany(
        { _id: { $in: assignedMatterIds } },
        { $addToSet: { externalOrganisationIds: org._id } },
      );
    }

    const invitation = await this.inviteModel.create({
      organisationId: org._id,
      email,
      firstName: dto.firstName?.trim(),
      lastName: dto.lastName?.trim(),
      role: dto.role || 'external_partner',
      assignedMatterIds,
      tokenHash,
      expiresAt,
      accessExpiresAt,
      invitedBy: Types.ObjectId.isValid(req?.user?.userId)
        ? new Types.ObjectId(req.user.userId)
        : undefined,
    });

    const portalOrigin =
      process.env.ADMIN_PORTAL_URL || req?.headers?.origin || 'https://portal.stalwartlc.com';
    const inviteUrl = `${String(portalOrigin).replace(/\/+$/, '')}/invite/external/${rawToken}`;

    const emailRes = await this.emailService.sendEmail({
      to: email,
      subject: `Stalwart Law Consult — External Collaboration Invitation (${org.name})`,
      clientName: [dto.firstName, dto.lastName].filter(Boolean).join(' ') || email,
      senderName: 'Stalwart Law Consult',
      senderRole: 'admin',
      body: `You have been invited to collaborate on Stalwart Law Consult Legal Portfolio as ${org.name}.\n\nAccept your invitation using this link (valid for ${hours} hours):\n${inviteUrl}\n\nYour access is scoped strictly to assigned engagements.`,
    });

    if (emailRes.status === 'not_configured') {
      this.logger.warn(`SMTP not configured — External invite URL for ${email}: ${inviteUrl}`);
    }

    if (Types.ObjectId.isValid(req?.user?.userId)) {
      await this.auditLogModel.create({
        userId: new Types.ObjectId(req.user.userId),
        action: 'external_invitation_sent',
        entityType: 'ExternalInvitation',
        entityId: invitation._id,
        metadata: {
          email,
          organisationId: String(org._id),
          organisationName: org.name,
          isCrossBorder: Boolean(org.isCrossBorder),
          jurisdiction: org.jurisdiction,
          assignedMatterCount: assignedMatterIds.length,
        },
      });
    }

    return {
      invitation,
      inviteToken: rawToken,
      inviteUrl,
      emailStatus: emailRes.status,
    };
  }

  @Public()
  @Post('invitations/accept')
  async acceptInvitation(
    @Body()
    body: {
      token: string;
      password: string;
      firstName?: string;
      lastName?: string;
    },
  ) {
    const token = (body?.token || '').trim();
    const password = (body?.password || '').toString();
    if (!token || password.length < 8) {
      throw new BadRequestException(
        'Valid invitation token and a password of at least 8 characters are required.',
      );
    }

    const tokenHash = this.hashToken(token);
    const invitation = await this.inviteModel.findOne({ tokenHash }).exec();
    if (!invitation) {
      throw new BadRequestException('Invalid invitation token.');
    }
    if (invitation.revokedAt) {
      throw new ForbiddenException('This invitation has been revoked.');
    }
    if (invitation.acceptedAt) {
      throw new BadRequestException('This invitation has already been accepted.');
    }
    if (new Date(invitation.expiresAt).getTime() < Date.now()) {
      throw new BadRequestException('This invitation has expired.');
    }

    const org = await this.orgModel.findById(invitation.organisationId).exec();
    if (!org || org.status !== 'active') {
      throw new ForbiddenException('The external organisation is no longer active.');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    let user = await this.userModel.findOne({ email: invitation.email.toLowerCase() }).exec();

    if (user) {
      user.passwordHash = passwordHash;
      user.role = invitation.role;
      user.organisationId = org._id as Types.ObjectId;
      user.assignedMatterIds = invitation.assignedMatterIds;
      user.accessExpiresAt = invitation.accessExpiresAt;
      user.offboardedAt = undefined;
      user.status = 'active';
      user.tokenVersion = (user.tokenVersion ?? 1) + 1;
      await user.save();
    } else {
      user = await this.userModel.create({
        email: invitation.email.toLowerCase(),
        firstName: body.firstName?.trim() || invitation.firstName || org.name,
        lastName: body.lastName?.trim() || invitation.lastName || 'Partner',
        passwordHash,
        role: invitation.role,
        organisationId: org._id,
        assignedMatterIds: invitation.assignedMatterIds,
        accessExpiresAt: invitation.accessExpiresAt,
        status: 'active',
        title: `${org.name} (${invitation.role.replace('_', ' ')})`,
      });
    }

    invitation.acceptedAt = new Date();
    await invitation.save();

    await this.auditLogModel.create({
      userId: user._id as Types.ObjectId,
      action: 'external_invitation_accepted',
      entityType: 'ExternalOrganisation',
      entityId: org._id,
      metadata: {
        email: user.email,
        role: user.role,
        isCrossBorder: Boolean(org.isCrossBorder),
        jurisdiction: org.jurisdiction,
      },
    });

    const plainUser = user.toObject();
    delete (plainUser as any).passwordHash;
    return this.authService.login(plainUser);
  }

  @Post('invitations/:id/revoke')
  async revokeInvitation(@Param('id') id: string, @Req() req: any) {
    if (!isAdminRole(req?.user?.role)) {
      throw new ForbiddenException('Only administrators can revoke invitations.');
    }
    const updated = await this.inviteModel
      .findByIdAndUpdate(id, { revokedAt: new Date() }, { new: true })
      .exec();
    if (!updated) throw new NotFoundException('Invitation not found.');
    return updated;
  }

  @Post('nominate')
  async nominateTeamMember(
    @Body()
    dto: {
      email: string;
      firstName?: string;
      lastName?: string;
      role?: 'external_partner' | 'external_adviser';
      assignedMatterIds?: string[];
      assignedWorkstreamIds?: string[];
    },
    @Req() req: any,
  ) {
    const orgId = req?.user?.organisationId;
    if (!orgId || !Types.ObjectId.isValid(orgId)) {
      throw new ForbiddenException('Only designated external partners can nominate team members.');
    }
    const email = (dto?.email || '').trim().toLowerCase();
    if (!email) throw new BadRequestException('Nominee email is required.');

    const rawToken = crypto.randomBytes(24).toString('hex');
    return this.inviteModel.create({
      organisationId: new Types.ObjectId(orgId),
      email,
      firstName: dto.firstName?.trim(),
      lastName: dto.lastName?.trim(),
      role: dto.role || 'external_adviser',
      assignedMatterIds: (dto.assignedMatterIds || [])
        .filter((id) => Types.ObjectId.isValid(id))
        .map((id) => new Types.ObjectId(id)),
      assignedWorkstreamIds: (dto.assignedWorkstreamIds || [])
        .filter((id) => Types.ObjectId.isValid(id))
        .map((id) => new Types.ObjectId(id)),
      approvalStatus: 'pending_approval',
      nominatedBy: Types.ObjectId.isValid(req?.user?.userId)
        ? new Types.ObjectId(req.user.userId)
        : undefined,
      tokenHash: this.hashToken(rawToken),
      expiresAt: new Date(Date.now() + 72 * 60 * 60 * 1000),
    });
  }

  @Post('invitations/:id/approve')
  async approveNomination(@Param('id') id: string, @Req() req: any) {
    if (!isAdminRole(req?.user?.role) && req?.user?.role !== 'lawyer') {
      throw new ForbiddenException('Only Lead Counsel or Administrators can approve nominations.');
    }
    const inv = await this.inviteModel.findById(id).exec();
    if (!inv) throw new NotFoundException('Invitation not found.');
    const rawToken = crypto.randomBytes(24).toString('hex');
    inv.tokenHash = this.hashToken(rawToken);
    inv.approvalStatus = 'approved';
    inv.expiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000);
    await inv.save();

    const portalOrigin =
      process.env.ADMIN_PORTAL_URL || req?.headers?.origin || 'https://admin.stalwartlc.com';
    const inviteUrl = `${String(portalOrigin).replace(/\/+$/, '')}/invite/external/${rawToken}`;

    await this.emailService.sendEmail({
      to: inv.email,
      subject: 'Stalwart Law Consult — External Collaboration Invitation Approved',
      clientName: [inv.firstName, inv.lastName].filter(Boolean).join(' ') || inv.email,
      senderName: 'Stalwart Law Consult',
      senderRole: 'admin',
      body: `Your nomination to collaborate on Stalwart Law Consult has been approved.\n\nAccept your invitation:\n${inviteUrl}`,
    });

    return { invitation: inv, inviteUrl };
  }

  @Post(':id/offboard')
  async offboardOrganisation(@Param('id') id: string, @Req() req: any) {
    if (!isAdminRole(req?.user?.role)) {
      throw new ForbiddenException('Only administrators can offboard external organisations.');
    }
    const now = new Date();
    const org = await this.orgModel
      .findByIdAndUpdate(id, { status: 'offboarded', offboardedAt: now }, { new: true })
      .exec();
    if (!org) throw new NotFoundException('External organisation not found.');

    const usersResult = await this.userModel
      .updateMany(
        { organisationId: org._id },
        {
          $set: { status: 'suspended', offboardedAt: now },
          $inc: { tokenVersion: 1 },
        },
      )
      .exec();

    await this.inviteModel
      .updateMany(
        { organisationId: org._id, acceptedAt: null, revokedAt: null },
        { $set: { revokedAt: now } },
      )
      .exec();

    if (Types.ObjectId.isValid(req?.user?.userId)) {
      await this.auditLogModel.create({
        userId: new Types.ObjectId(req.user.userId),
        action: 'external_organisation_offboarded',
        entityType: 'ExternalOrganisation',
        entityId: org._id,
        metadata: {
          name: org.name,
          revokedUsers: usersResult.modifiedCount || 0,
        },
      });
    }

    return {
      organisation: org,
      revokedUsers: usersResult.modifiedCount || 0,
    };
  }
}
