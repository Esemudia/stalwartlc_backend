import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Request } from 'express';
import { User } from '../users/schemas/user.schema';
import { Client } from '../clients/schemas/client.schema';
import { getJwtSecret } from './jwt.config';
import { AuthenticatedUser, normalizeRole } from './request-context';

function extractJwtFromHeaderOrQuery(req: Request): string | null {
  const fromHeader = ExtractJwt.fromAuthHeaderAsBearerToken()(req);
  if (fromHeader) return fromHeader;
  const qToken = req?.query?.token;
  if (typeof qToken === 'string' && qToken.trim()) {
    return qToken.trim();
  }
  return null;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    @InjectModel(Client.name) private clientModel: Model<Client>,
  ) {
    super({
      jwtFromRequest: extractJwtFromHeaderOrQuery,
      ignoreExpiration: false,
      secretOrKey: getJwtSecret(),
    });
  }

  async validate(payload: any): Promise<AuthenticatedUser> {
    if (!payload?.sub) {
      throw new UnauthorizedException('Invalid authentication token.');
    }

    if (payload.mfaPending) {
      throw new UnauthorizedException('MFA verification is required to complete sign-in.');
    }

    const accountType = payload.accountType || (payload.role === 'client' ? 'client' : 'user');

    if (accountType === 'client') {
      const client = await this.clientModel.findById(payload.sub).exec();
      if (!client) {
        throw new UnauthorizedException('Client account no longer exists.');
      }
      if ((client.status || 'active').toLowerCase() !== 'active') {
        throw new UnauthorizedException('Client account is not active.');
      }
      const currentVersion = client.tokenVersion ?? 1;
      if (payload.tokenVersion !== undefined && payload.tokenVersion !== currentVersion) {
        throw new UnauthorizedException('Session has been invalidated. Please sign in again.');
      }
      return {
        userId: String(client._id),
        clientId: String(client._id),
        email: client.email,
        role: normalizeRole(payload.role || 'client'),
        accountType: 'client',
        tokenVersion: currentVersion,
      };
    }

    const user = await this.userModel.findById(payload.sub).exec();
    if (!user) {
      throw new UnauthorizedException('User account no longer exists.');
    }
    if ((user.status || 'active').toLowerCase() !== 'active') {
      throw new UnauthorizedException('Account has been suspended or deactivated.');
    }
    if (user.offboardedAt && new Date(user.offboardedAt).getTime() <= Date.now()) {
      throw new UnauthorizedException('Your access has been offboarded and revoked.');
    }
    if (user.accessExpiresAt && new Date(user.accessExpiresAt).getTime() <= Date.now()) {
      throw new UnauthorizedException('Your temporary portal access has expired.');
    }
    const currentVersion = user.tokenVersion ?? 1;
    if (payload.tokenVersion !== undefined && payload.tokenVersion !== currentVersion) {
      throw new UnauthorizedException('Session has been invalidated. Please sign in again.');
    }

    return {
      userId: String(user._id),
      email: user.email,
      role: normalizeRole(user.role),
      accountType: user.organisationId ? 'external' : 'user',
      organisationId: user.organisationId ? String(user.organisationId) : undefined,
      assignedMatterIds: (user.assignedMatterIds || []).map((id) => String(id)),
      assignedEntityIds: (user.assignedEntityIds || []).map((id) => String(id)),
      tokenVersion: currentVersion,
    };
  }
}
