export type AccountType = 'user' | 'client' | 'external';

export interface AuthenticatedUser {
  userId: string;
  email: string;
  role: string;
  accountType: AccountType;
  clientId?: string;
  organisationId?: string;
  assignedMatterIds?: string[];
  assignedEntityIds?: string[];
  tokenVersion?: number;
}

export function normalizeRole(role?: string): string {
  const r = (role || '').toLowerCase().trim();
  if (r === 'superadmin') return 'super_admin';
  return r;
}

export function isAdminRole(role?: string): boolean {
  const normalized = normalizeRole(role);
  return [
    'super_admin',
    'admin',
    'managing_partner',
    'exec_secretary',
  ].includes(normalized);
}

export function isSuperAdminRole(role?: string): boolean {
  const normalized = normalizeRole(role);
  return ['super_admin', 'managing_partner'].includes(normalized);
}

export function isClientRole(role?: string): boolean {
  const normalized = normalizeRole(role);
  return ['client', 'client_admin', 'director'].includes(normalized);
}

export function isExternalRole(role?: string): boolean {
  const normalized = normalizeRole(role);
  return ['external_partner', 'external_adviser'].includes(normalized);
}
