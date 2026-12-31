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
export declare function normalizeRole(role?: string): string;
export declare function isAdminRole(role?: string): boolean;
export declare function isSuperAdminRole(role?: string): boolean;
export declare function isClientRole(role?: string): boolean;
export declare function isExternalRole(role?: string): boolean;
