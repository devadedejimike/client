import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Users as UsersIcon, UserPlus, Pencil, Trash2, Search, ShieldCheck, User as UserIcon } from 'lucide-react';
import { userApi } from '../../lib/endpoints';
import { extractError } from '../../lib/api';
import { useToast } from '../../context/ToastContext';
import { Card, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { DataTable } from '../../components/ui/DataTable';
import { EmptyState } from '../../components/ui/EmptyState';
import { FullSpinner } from '../../components/ui/Spinner';
import { formatDate } from '../../lib/format';
import type { User, UserRole } from '../../types';

const createSchema = z.object({
  name: z.string().min(2, 'Name too short').max(80),
  email: z.string().email('Valid email required'),
  password: z.string().min(6, 'Min 6 characters'),
  role: z.enum(['admin', 'user']),
});
type CreateData = z.infer<typeof createSchema>;

export function AdminUsersPage() {
  const { notify } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [deleting, setDeleting] = useState<User | null>(null);

  const load = () => {
    setLoading(true);
    userApi
      .list()
      .then(setUsers)
      .catch((e) => notify(extractError(e), 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const filtered = users.filter(
    (u) => u.name.toLowerCase().includes(query.toLowerCase()) || u.email.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Users</h1>
          <p className="mt-1 text-sm text-slate-500">Create, edit, and deactivate user accounts.</p>
        </div>
        <Button icon={UserPlus} onClick={() => setCreateOpen(true)}>
          New user
        </Button>
      </div>

      <Card className="p-0">
        <div className="flex items-center justify-between border-b border-slate-100 p-4">
          <div className="relative w-full max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              className="input-base pl-9"
              placeholder="Search by name or email…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <Badge tone="slate">{filtered.length} shown</Badge>
        </div>
        {loading ? (
          <FullSpinner />
        ) : filtered.length === 0 ? (
          <EmptyState icon={<UsersIcon className="h-6 w-6" />} title="No users found" description="Create a user to get started." />
        ) : (
          <DataTable
            columns={[
              {
                key: 'name',
                header: 'User',
                render: (u) => (
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-700">
                      {u.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">{u.name}</p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </div>
                  </div>
                ),
              },
              {
                key: 'role',
                header: 'Role',
                render: (u) =>
                  u.role === 'admin' ? (
                    <Badge tone="violet"><ShieldCheck className="h-3 w-3" /> Admin</Badge>
                  ) : (
                    <Badge tone="sky"><UserIcon className="h-3 w-3" /> User</Badge>
                  ),
              },
              {
                key: 'status',
                header: 'Status',
                render: (u) => (u.isActive ? <Badge tone="emerald">Active</Badge> : <Badge tone="rose">Deactivated</Badge>),
              },
              { key: 'created', header: 'Created', render: (u) => <span className="text-xs text-slate-500">{formatDate(u.createdAt)}</span> },
              {
                key: 'actions',
                header: '',
                className: 'text-right',
                render: (u) => (
                  <div className="flex justify-end gap-1">
                    <button onClick={() => setEditing(u)} className="btn-ghost px-2 py-1.5" title="Edit">
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button onClick={() => setDeleting(u)} className="btn-ghost px-2 py-1.5 text-rose-600 hover:bg-rose-50" title="Delete">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ),
              },
            ]}
            data={filtered}
            rowKey={(u) => u.id}
          />
        )}
      </Card>

      <CreateUserModal open={createOpen} onClose={() => setCreateOpen(false)} onCreated={load} />
      {editing && <EditUserModal user={editing} onClose={() => setEditing(null)} onSaved={load} />}
      {deleting && <DeleteUserModal user={deleting} onClose={() => setDeleting(null)} onDeleted={load} />}
    </div>
  );
}

function CreateUserModal({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: () => void }) {
  const { notify } = useToast();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateData>({ resolver: zodResolver(createSchema), defaultValues: { role: 'user' } });

  const submit = async (data: CreateData) => {
    try {
      await userApi.create(data);
      notify('User created', 'success');
      reset();
      onClose();
      onCreated();
    } catch (e) {
      notify(extractError(e), 'error');
    }
  };

  return (
    <Modal
      open={open}
      title="Create user"
      description="Provision a new admin or standard user account."
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit(submit)} loading={isSubmitting}>Create user</Button>
        </>
      }
    >
      <Input label="Full name" placeholder="Jane Doe" error={errors.name?.message} {...register('name')} />
      <Input label="Email" type="email" placeholder="jane@example.com" error={errors.email?.message} {...register('email')} />
      <Input label="Password" type="password" placeholder="Min 6 characters" error={errors.password?.message} {...register('password')} />
      <Select label="Role" error={errors.role?.message} {...register('role')}>
        <option value="user">User</option>
        <option value="admin">Admin</option>
      </Select>
    </Modal>
  );
}

const editSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  email: z.string().email().optional(),
  role: z.enum(['admin', 'user']).optional(),
  isActive: z.boolean().optional(),
  password: z.string().min(6).optional().or(z.literal('')),
});
type EditData = z.infer<typeof editSchema>;

function EditUserModal({ user, onClose, onSaved }: { user: User; onClose: () => void; onSaved: () => void }) {
  const { notify } = useToast();
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<EditData>({
    resolver: zodResolver(editSchema),
    defaultValues: { name: user.name, email: user.email, role: user.role, isActive: user.isActive, password: '' },
  });

  const submit = async (data: EditData) => {
    const patch: Record<string, unknown> = {};
    if (data.name && data.name !== user.name) patch.name = data.name;
    if (data.email && data.email !== user.email) patch.email = data.email;
    if (data.role && data.role !== user.role) patch.role = data.role;
    if (typeof data.isActive === 'boolean' && data.isActive !== user.isActive) patch.isActive = data.isActive;
    if (data.password) patch.password = data.password;
    if (Object.keys(patch).length === 0) {
      notify('No changes to save', 'info');
      return;
    }
    try {
      await userApi.update(user.id, patch);
      notify('User updated', 'success');
      onClose();
      onSaved();
    } catch (e) {
      notify(extractError(e), 'error');
    }
  };

  return (
    <Modal
      open
      title={`Edit ${user.name}`}
      description={user.email}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit(submit)} loading={isSubmitting}>Save changes</Button>
        </>
      }
    >
      <Input label="Full name" error={errors.name?.message} {...register('name')} />
      <Input label="Email" type="email" error={errors.email?.message} {...register('email')} />
      <Select label="Role" {...register('role')}>
        <option value="user">User</option>
        <option value="admin">Admin</option>
      </Select>
      <label className="flex items-center gap-2.5">
        <input type="checkbox" className="h-4 w-4 rounded border-slate-300" {...register('isActive')} />
        <span className="text-sm text-slate-700">Account active</span>
      </label>
      <Input label="New password (optional)" type="password" placeholder="Leave blank to keep current" error={errors.password?.message} {...register('password')} />
    </Modal>
  );
}

function DeleteUserModal({ user, onClose, onDeleted }: { user: User; onClose: () => void; onDeleted: () => void }) {
  const { notify } = useToast();
  const [busy, setBusy] = useState(false);

  const confirm = async () => {
    setBusy(true);
    try {
      await userApi.remove(user.id);
      notify('User deleted', 'success');
      onClose();
      onDeleted();
    } catch (e) {
      notify(extractError(e), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open
      title="Delete user"
      description="This permanently removes the account. This action cannot be undone."
      onClose={onClose}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant="danger" loading={busy} onClick={confirm}>Delete</Button>
        </>
      }
    >
      <p className="text-sm text-slate-600">
        You are about to delete <span className="font-semibold text-slate-900">{user.name}</span> ({user.email}).
      </p>
    </Modal>
  );
}
