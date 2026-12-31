import { Test } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { getModelToken } from '@nestjs/mongoose';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import * as bcrypt from 'bcrypt';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './jwt.strategy';
import { JwtAuthGuard } from './jwt-auth.guard';
import { RolesGuard } from './roles.guard';
import { UsersService } from '../users/users.service';
import { EmailService } from '../communications/email.service';
import { User } from '../users/schemas/user.schema';
import { Client } from '../clients/schemas/client.schema';
import { getJwtSecret } from './jwt.config';

describe('JWT HTTP End-to-End Flow', () => {
  let app: INestApplication;
  let baseUrl: string;

  beforeAll(async () => {
    const passwordHash = await bcrypt.hash('admin123', 10);
    const fakeUser: any = {
      _id: '6a8ab3ec7e0225127cdc0dac',
      firstName: 'Super',
      lastName: 'Administrator',
      email: 'admin@stalwartlc.com',
      passwordHash,
      role: 'super_admin',
      status: 'active',
      tokenVersion: 1,
      twoFactorEnabled: false,
      toObject() {
        return { ...this };
      },
    };

    const fakeUserModel = {
      findOne: () => ({ exec: async () => fakeUser }),
      findById: () => ({
        exec: async () => fakeUser,
        select: () => ({ exec: async () => fakeUser }),
      }),
      findByIdAndUpdate: () => ({ exec: async () => fakeUser }),
    };

    const fakeClientModel = {
      findById: () => ({ exec: async () => null }),
    };

    const moduleRef = await Test.createTestingModule({
      imports: [
        PassportModule.register({ defaultStrategy: 'jwt' }),
        JwtModule.registerAsync({
          useFactory: () => ({
            secret: getJwtSecret(),
            signOptions: { expiresIn: '1d' },
          }),
        }),
      ],
      controllers: [AuthController],
      providers: [
        AuthService,
        JwtStrategy,
        { provide: APP_GUARD, useClass: JwtAuthGuard },
        { provide: APP_GUARD, useClass: RolesGuard },
        {
          provide: UsersService,
          useValue: { findByEmail: async () => fakeUser },
        },
        {
          provide: EmailService,
          useValue: { sendEmail: async () => ({ delivered: false, status: 'not_configured' }) },
        },
        { provide: getModelToken(User.name), useValue: fakeUserModel },
        { provide: getModelToken(Client.name), useValue: fakeClientModel },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    await app.listen(0);
    const addr = app.getHttpServer().address();
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  afterAll(async () => {
    if (app) await app.close();
  });

  it('logs in and accesses protected /api/v1/auth/me with Bearer token', async () => {
    const unauthRes = await fetch(`${baseUrl}/api/v1/auth/me`);
    expect(unauthRes.status).toBe(401);

    const loginRes = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@stalwartlc.com', password: 'admin123' }),
    });
    expect(loginRes.status).toBe(201);
    const loginBody = await loginRes.json();
    expect(loginBody.access_token).toBeTruthy();

    const meRes = await fetch(`${baseUrl}/api/v1/auth/me`, {
      headers: { Authorization: `Bearer ${loginBody.access_token}` },
    });
    expect(meRes.status).toBe(200);
    const meBody = await meRes.json();
    expect(meBody.authUser.email).toBe('admin@stalwartlc.com');
  });
});
