import * as path from 'path';
import * as dotenv from 'dotenv';

dotenv.config();
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export function getJwtSecret(): string {
  return (process.env.JWT_SECRET || 'super-secret-key-change-in-production').trim();
}
