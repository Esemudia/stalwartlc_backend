import { ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from './roles.guard';
import { isAdminRole, isClientRole, isExternalRole, normalizeRole } from './request-context';

describe('Phase 1 Security Guards & Role Context', () => {
  it('normalizes roles and identifies admin, client, and external roles', () => {
    expect(normalizeRole('superadmin')).toBe('super_admin');
    expect(isAdminRole('super_admin')).toBe(true);
    expect(isAdminRole('managing_partner')).toBe(true);
    expect(isAdminRole('client')).toBe(false);
    expect(isClientRole('director')).toBe(true);
    expect(isExternalRole('external_partner')).toBe(true);
  });

  it('allows public routes without roles', () => {
    const reflector = {
      getAllAndOverride: jest.fn().mockReturnValueOnce(true),
    } as unknown as Reflector;
    const guard = new RolesGuard(reflector);
    const ctx = {
      getHandler: () => ({}),
      getClass: () => ({}),
      switchToHttp: () => ({ getRequest: () => ({}) }),
    } as any;
    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('blocks unauthorized role with ForbiddenException', () => {
    const reflector = {
      getAllAndOverride: jest
        .fn()
        .mockReturnValueOnce(false)
        .mockReturnValueOnce(['super_admin']),
    } as unknown as Reflector;
    const guard = new RolesGuard(reflector);
    const ctx = {
      getHandler: () => ({}),
      getClass: () => ({}),
      switchToHttp: () => ({ getRequest: () => ({ user: { role: 'client' } }) }),
    } as any;
    expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException);
  });

  it('allows matching role', () => {
    const reflector = {
      getAllAndOverride: jest
        .fn()
        .mockReturnValueOnce(false)
        .mockReturnValueOnce(['super_admin', 'managing_partner']),
    } as unknown as Reflector;
    const guard = new RolesGuard(reflector);
    const ctx = {
      getHandler: () => ({}),
      getClass: () => ({}),
      switchToHttp: () => ({ getRequest: () => ({ user: { role: 'superadmin' } }) }),
    } as any;
    expect(guard.canActivate(ctx)).toBe(true);
  });
});
