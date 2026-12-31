export function getJwtSecret(): string {
  return process.env.JWT_SECRET || 'super-secret-key-change-in-production';
}
