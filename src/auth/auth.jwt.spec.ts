import { Test } from '@nestjs/testing';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { getModelToken } from '@nestjs/mongoose';
import { getJwtSecret } from './jwt.config';
import { JwtStrategy } from './jwt.strategy';
import { User } from '../users/schemas/user.schema';
import { Client } from '../clients/schemas/client.schema';

describe('JWT Sign & Strategy Validation', () => {
  it('signs a token and validates it with JwtStrategy', async () => {
    const fakeUser = {
      _id: '6a8ab3ec7e0225127cdc0dac',
      email: 'admin@stalwartlc.com',
      role: 'super_admin',
      status: 'active',
      tokenVersion: 1,
    };

    const moduleRef = await Test.createTestingModule({
      imports: [
        JwtModule.registerAsync({
          useFactory: () => ({
            secret: getJwtSecret(),
            signOptions: { expiresIn: '1d' },
          }),
        }),
      ],
      providers: [
        JwtStrategy,
        {
          provide: getModelToken(User.name),
          useValue: { findById: () => ({ exec: async () => fakeUser }) },
        },
        {
          provide: getModelToken(Client.name),
          useValue: { findById: () => ({ exec: async () => null }) },
        },
      ],
    }).compile();

    const jwtService = moduleRef.get(JwtService);
    const strategy = moduleRef.get(JwtStrategy);

    const token = jwtService.sign({
      sub: fakeUser._id,
      email: fakeUser.email,
      role: fakeUser.role,
      accountType: 'user',
      tokenVersion: 1,
    });

    const decoded = jwtService.verify(token, { secret: getJwtSecret() });
    const validated = await strategy.validate(decoded);

    expect(validated.userId).toBe(fakeUser._id);
    expect(validated.role).toBe('super_admin');
    expect(validated.email).toBe('admin@stalwartlc.com');
  });
});
