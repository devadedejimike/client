import { api } from './api';
import type {
  User,
  Recipient,
  FileRecord,
  Block,
  AuditLog,
  DownloadRecord,
  DashboardStats,
  ActivityPoint,
  TopUser,
  BlockchainHistory,
  BlockchainValidation,
  Paginated,
} from '../types';

interface LoginResponse {
  token: string;
  user: User;
}

async function get<T>(url: string): Promise<T> {
  const res = await api.get<{ success: true; message: string; data: T }>(url);
  return res.data.data;
}

async function post<T>(url: string, body?: unknown): Promise<T> {
  const res = await api.post<{ success: true; message: string; data: T }>(url, body);
  return res.data.data;
}

async function patchApi<T>(url: string, body?: unknown): Promise<T> {
  const res = await api.patch<{ success: true; message: string; data: T }>(url, body);
  return res.data.data;
}

async function del<T>(url: string): Promise<T> {
  const res = await api.delete<{ success: true; message: string; data: T }>(url);
  return res.data.data;
}

export const authApi = {
  login: (email: string, password: string) => post<LoginResponse>('/auth/login', { email, password }),
  me: () => get<User>('/auth/me'),
  logout: () => post<null>('/auth/logout'),
  updateProfile: (patch: Partial<{ name: string; email: string; currentPassword: string; newPassword: string }>) =>
    patchApi<User>('/auth/me', patch),
};

export const userApi = {
  list: () => get<User[]>('/users'),
  recipients: () => get<Recipient[]>('/users/recipients'),
  create: (body: { name: string; email: string; password: string; role?: 'admin' | 'user' }) =>
    post<User>('/users', body),
  update: (
    id: string,
    body: Partial<{ name: string; email: string; role: 'admin' | 'user'; isActive: boolean; password: string }>,
  ) => patchApi<User>(`/users/${id}`, body),
  remove: (id: string) => del<null>(`/users/${id}`),
};

export const fileApi = {
  upload: (formData: FormData) =>
    api
      .post<{ success: true; message: string; data: { file: FileRecord & { blockNumber: number; blockHash: string } } }>(
        '/files/upload',
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } },
      )
      .then((r) => r.data.data.file),
  sent: () => get<FileRecord[]>('/files/sent'),
  received: () => get<FileRecord[]>('/files/received'),
  all: () => get<FileRecord[]>('/files/all'),
  info: (id: string) => get<FileRecord>(`/files/${id}`),
  remove: (id: string) => del<null>(`/files/${id}`),
  downloadUrl: (id: string) => `${api.defaults.baseURL}/files/${id}/download`,
  decryptUrl: (id: string) => `${api.defaults.baseURL}/files/${id}/decrypt`,
  decrypt: (id: string) => post<null>(`/files/${id}/decrypt`),
};

export const contactApi = {
  submit: (body: { name: string; email: string; message: string }) => post<null>('/contact', body),
};

export const blockchainApi = {
  history: (page = 1, limit = 20) =>
    get<BlockchainHistory>(`/blockchain?page=${page}&limit=${limit}`),
  block: (number: number) => get<Block>(`/blockchain/${number}`),
  validate: () => get<BlockchainValidation>('/blockchain/validate'),
};

export const auditApi = {
  logs: (page = 1, limit = 20, action?: string) =>
    get<Paginated<AuditLog>>(
      `/admin/audit-logs?page=${page}&limit=${limit}${action ? `&action=${action}` : ''}`,
    ),
  downloads: (page = 1, limit = 20) =>
    get<Paginated<DownloadRecord>>(`/admin/download-history?page=${page}&limit=${limit}`),
};

export const reportApi = {
  stats: () => get<DashboardStats>('/reports/stats'),
  activity: (days = 14) => get<ActivityPoint[]>(`/reports/activity?days=${days}`),
  topUsers: (limit = 5) => get<TopUser[]>(`/reports/top-users?limit=${limit}`),
};
