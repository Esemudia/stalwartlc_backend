import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { UsersService } from '../users/users.service';
import { User } from '../users/schemas/user.schema';
import { Client } from '../clients/schemas/client.schema';
import { EmailService } from '../communications/email.service';
import { AuthenticatedUser, normalizeRole } from './request-context';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private emailService: EmailService,
    @InjectModel(User.name) private userModel: Model<User>,
    @InjectModel(Client.name) private clientModel: Model<Client>,
  ) {}

  private hashOtp(code: string): string {
    return crypto.createHash('sha256').update(code.trim()).digest('hex');
  }

  async validateUser(email: string, pass: string): Promise<any> {
    const user = await this.usersService.findByEmail(email);
    if (!user) {
      this.logger.warn(`Login failed: no user found for ${email}`);
      return null;
    }
    if ((user.status || 'active').toLowerCase() !== 'active') {
      throw new UnauthorizedException('Account is suspended or inactive.');
    }
    if (user.offboardedAt && new Date(user.offboardedAt).getTime() <= Date.now()) {
      throw new UnauthorizedException('Your access has been offboarded and revoked.');
    }
    if (user.accessExpiresAt && new Date(user.accessExpiresAt).getTime() <= Date.now()) {
      throw new UnauthorizedException('Your portal access has expired.');
    }
    if (await bcrypt.compare(pass, user.passwordHash)) {
      const result = user.toObject();
      delete result.passwordHash;
      return result;
    }
    this.logger.warn(`Login failed: password mismatch for ${email}`);
    return null;
  }

  private buildUserSessionResponse(user: any) {
    const role = normalizeRole(user.role);
    const tokenVersion = user.tokenVersion ?? 1;
    const payload = {
      email: user.email,
      sub: String(user._id),
      role,
      accountType: user.organisationId ? 'external' : 'user',
      organisationId: user.organisationId ? String(user.organisationId) : undefined,
      tokenVersion,
    };
    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user._id,
        name: user.firstName ? `${user.firstName} ${user.lastName}` : user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role,
        avatarUrl: user.avatarUrl,
        phone: user.phone,
        title: user.title,
        department: user.department,
        barNumber: user.barNumber,
        bio: user.bio,
        twoFactorEnabled: Boolean(user.twoFactorEnabled),
        organisationId: user.organisationId ? String(user.organisationId) : undefined,
        accessExpiresAt: user.accessExpiresAt,
      },
    };
  }

  async login(user: any) {
    if (user.twoFactorEnabled) {
      const otp = crypto.randomInt(100000, 1000000).toString();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
      await this.userModel.findByIdAndUpdate(user._id, {
        mfaOtpHash: this.hashOtp(otp),
        mfaOtpExpiresAt: expiresAt,
      });

      const emailRes = await this.emailService.sendEmail({
        to: user.email,
        subject: 'Stalwart Law Consult — Verification Code (MFA)',
        clientName: user.firstName ? `${user.firstName} ${user.lastName}` : user.email,
        senderName: 'Stalwart Law Consult Security',
        senderRole: 'security',
        body: `Your 6-digit login verification code is:\n\n${otp}\n\nThis code expires in 10 minutes.`,
      });

      if (emailRes.status === 'not_configured') {
        this.logger.warn(`SMTP not configured — MFA OTP for ${user.email}: ${otp}`);
      }

      const mfaToken = this.jwtService.sign(
        {
          sub: String(user._id),
          email: user.email,
          accountType: user.organisationId ? 'external' : 'user',
          mfaPending: true,
        },
        { expiresIn: '10m' },
      );

      return {
        mfaRequired: true,
        mfaToken,
        method: user.mfaMethod || 'email_otp',
        emailStatus: emailRes.status,
      };
    }

    await this.userModel.findByIdAndUpdate(user._id, { lastLoginAt: new Date() });
    return this.buildUserSessionResponse(user);
  }

  async issueClientToken(client: any) {
    const tokenVersion = client.tokenVersion ?? 1;
    const payload = {
      email: client.email,
      sub: String(client._id),
      role: 'client',
      accountType: 'client',
      clientId: String(client._id),
      tokenVersion,
    };
    await this.clientModel.findByIdAndUpdate(client._id, { lastLoginAt: new Date() });
    return this.jwtService.sign(payload);
  }

  async issueClientMfaChallenge(client: any) {
    const otp = crypto.randomInt(100000, 1000000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
    await this.clientModel.findByIdAndUpdate(client._id, {
      mfaOtpHash: this.hashOtp(otp),
      mfaOtpExpiresAt: expiresAt,
    });

    const isCorp = (client.type || '').toLowerCase() === 'corporate';
    const clientName = isCorp
      ? client.companyName || 'Valued Client'
      : `${client.firstName || ''} ${client.lastName || ''}`.trim() || 'Valued Client';

    const emailRes = await this.emailService.sendEmail({
      to: client.email,
      subject: 'Stalwart Law Consult — Client Portal MFA Code',
      clientName,
      senderName: 'Stalwart Law Consult Security',
      senderRole: 'security',
      body: `Your 6-digit Client Portal verification code is:\n\n${otp}\n\nThis code expires in 10 minutes.`,
    });

    if (emailRes.status === 'not_configured') {
      this.logger.warn(`SMTP not configured — Client MFA OTP for ${client.email}: ${otp}`);
    }

    const mfaToken = this.jwtService.sign(
      {
        sub: String(client._id),
        email: client.email,
        accountType: 'client',
        mfaPending: true,
      },
      { expiresIn: '10m' },
    );

    return {
      mfaRequired: true,
      mfaToken,
      method: client.mfaMethod || 'email_otp',
      emailStatus: emailRes.status,
    };
  }

  async verifyMfaOtp(mfaToken: string, code: string) {
    if (!mfaToken || !code?.trim()) {
      throw new BadRequestException('MFA token and 6-digit verification code are required.');
    }

    let decoded: any;
    try {
      decoded = this.jwtService.verify(mfaToken);
    } catch {
      throw new UnauthorizedException('MFA session expired. Please sign in again.');
    }

    if (!decoded?.mfaPending || !decoded?.sub) {
      throw new UnauthorizedException('Invalid MFA token.');
    }

    const codeHash = this.hashOtp(code);

    if (decoded.accountType === 'client') {
      const client = await this.clientModel.findById(decoded.sub).exec();
      if (!client || !client.mfaOtpHash || !client.mfaOtpExpiresAt) {
        throw new UnauthorizedException('No active MFA challenge found.');
      }
      if (client.mfaOtpExpiresAt.getTime() < Date.now()) {
        throw new UnauthorizedException('MFA code has expired. Please sign in again.');
      }
      if (client.mfaOtpHash !== codeHash) {
        throw new UnauthorizedException('Invalid verification code.');
      }
      client.mfaOtpHash = undefined;
      client.mfaOtpExpiresAt = undefined;
      client.lastLoginAt = new Date();
      await client.save();

      const access_token = await this.issueClientToken(client);
      const obj = client.toObject() as any;
      delete obj.passwordHash;
      delete obj.resetPasswordTokenHash;
      delete obj.resetPasswordExpiresAt;
      delete obj.mfaOtpHash;
      return { ...obj, hasPassword: Boolean(client.passwordHash), access_token };
    }

    const user = await this.userModel.findById(decoded.sub).exec();
    if (!user || !user.mfaOtpHash || !user.mfaOtpExpiresAt) {
      throw new UnauthorizedException('No active MFA challenge found.');
    }
    if (user.mfaOtpExpiresAt.getTime() < Date.now()) {
      throw new UnauthorizedException('MFA code has expired. Please sign in again.');
    }
    if (user.mfaOtpHash !== codeHash) {
      throw new UnauthorizedException('Invalid verification code.');
    }
    user.mfaOtpHash = undefined;
    user.mfaOtpExpiresAt = undefined;
    user.lastLoginAt = new Date();
    await user.save();

    return this.buildUserSessionResponse(user);
  }

  async toggleMfa(authUser: AuthenticatedUser, enabled: boolean) {
    if (authUser.accountType === 'client') {
      const updated = await this.clientModel
        .findByIdAndUpdate(
          authUser.userId,
          { twoFactorEnabled: Boolean(enabled), mfaMethod: enabled ? 'email_otp' : 'none' },
          { new: true },
        )
        .exec();
      return { twoFactorEnabled: Boolean(updated?.twoFactorEnabled), mfaMethod: updated?.mfaMethod || 'none' };
    }

    const updated = await this.userModel
      .findByIdAndUpdate(
        authUser.userId,
        { twoFactorEnabled: Boolean(enabled), mfaMethod: enabled ? 'email_otp' : 'none' },
        { new: true },
      )
      .exec();
    return { twoFactorEnabled: Boolean(updated?.twoFactorEnabled), mfaMethod: updated?.mfaMethod || 'none' };
  }

  async getProfile(authUser: AuthenticatedUser) {
    if (authUser.accountType === 'client') {
      const client = await this.clientModel.findById(authUser.userId).select('-passwordHash -resetPasswordTokenHash -mfaOtpHash').exec();
      return { accountType: 'client', profile: client, authUser };
    }
    const user = await this.userModel.findById(authUser.userId).select('-passwordHash -mfaOtpHash -totpSecret').exec();
    return { accountType: authUser.accountType, profile: user, authUser };
  }
}
