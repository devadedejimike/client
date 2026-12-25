export type UserRole = 'admin' | 'user';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Recipient {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface FileRecord {
  id: string;
  originalName: string;
  mimeType: string;
  size: number;
  fileHash: string;
  description: string;
  sender: { id: string; name: string; email: string; role?: UserRole };
  recipient: { id: string; name: string; email: string; role?: UserRole };
  downloadedAt: string | null;
  status: 'locked' | 'decrypting' | 'downloaded' | 'integrity_failed';
  createdAt: string;
  updatedAt: string;
  blockNumber?: number;
  blockHash?: string;
}

export interface Block {
  id: string;
  blockNumber: number;
  previousHash: string;
  currentHash: string;
  fileHash: string;
  sender: { id: string; name: string; email: string };
  recipient: { id: string; name: string; email: string };
  fileId: { id: string; originalName: string };
  timestamp: number;
  status: 'pending' | 'confirmed' | 'failed';
  nonce: number;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  action: string;
  actor: { id: string; name: string; email: string; role: UserRole } | null;
  actorRole: UserRole | 'system';
  target: string;
  ip: string;
  meta: Record<string, unknown>;
  createdAt: string;
}

export interface DownloadRecord {
  id: string;
  file: { id: string; originalName: string };
  user: { id: string; name: string; email: string };
  integrityVerified: boolean;
  fileSize: number;
  ip: string;
  createdAt: string;
}

export interface DashboardStats {
  totalUsers: number;
  activeUsers: number;
  admins: number;
  filesUploaded: number;
  transfers: number;
  downloads: number;
  failedIntegrity: number;
  totalBlocks: number;
}

export interface ActivityPoint {
  date: string;
  uploads: number;
  downloads: number;
}

export interface TopUser {
  userId: string;
  name: string;
  email: string;
  uploads: number;
  downloads: number;
}

export interface Paginated<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface BlockchainHistory {
  blocks: Block[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface BlockchainValidation {
  valid: boolean;
  brokenAt: number | null;
  totalBlocks: number;
}
