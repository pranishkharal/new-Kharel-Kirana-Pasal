// Safe client-importable security role types (zero Node fs/crypto imports)
import type { UserRole } from '@/types';

export type AdminRole = Exclude<UserRole, 'customer'>;
