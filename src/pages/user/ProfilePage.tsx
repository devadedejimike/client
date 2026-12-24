import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { UserCircle, Mail, Lock, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authApi } from '../../lib/endpoints';
import { extractError } from '../../lib/api';
import { useToast } from '../../context/ToastContext';
import { Card, CardHeader } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { FullSpinner } from '../../components/ui/Spinner';
import { formatDate, initials } from '../../lib/format';

const profileSchema = z.object({
  name: z.string().min(2, 'Name too short').max(80),
  email: z.string().email('Valid email required'),
  currentPassword: z.string().optional(),
  newPassword: z.string().min(6, 'Min 6 characters').optional().or(z.literal('')),
});
type ProfileData = z.infer<typeof profileSchema>;

export function ProfilePage() {
  const { user, refresh, loading } = useAuth();
  const { notify } = useToast();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProfileData>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user?.name ?? '', email: user?.email ?? '', currentPassword: '', newPassword: '' },
    values: user ? { name: user.name, email: user.email, currentPassword: '', newPassword: '' } : undefined,
  });

  if (loading || !user) return <FullSpinner label="Loading profile…" />;

  const submit = async (data: ProfileData) => {
    const patch: Record<string, unknown> = {};
    if (data.name !== user.name) patch.name = data.name;
    if (data.email !== user.email) patch.email = data.email;
    if (data.newPassword) {
      patch.newPassword = data.newPassword;
      patch.currentPassword = data.currentPassword;
    }
    if (Object.keys(patch).length === 0) {
      notify('No changes to save', 'info');
      return;
    }
    try {
      await authApi.updateProfile(patch);
      notify('Profile updated', 'success');
      reset({ name: data.name, email: data.email, currentPassword: '', newPassword: '' });
      await refresh();
    } catch (e) {
      notify(extractError(e), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Profile</h1>
        <p className="mt-1 text-sm text-slate-500">Manage your account details and password.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <div className="flex flex-col items-center text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-slate-900 text-xl font-semibold text-white">
              {initials(user.name)}
            </div>
            <p className="mt-4 text-base font-semibold text-slate-900">{user.name}</p>
            <p className="text-sm text-slate-500">{user.email}</p>
            <div className="mt-3 flex gap-2">
              {user.role === 'admin' ? (
                <Badge tone="violet"><ShieldCheck className="h-3 w-3" /> Administrator</Badge>
              ) : (
                <Badge tone="sky"><UserCircle className="h-3 w-3" /> User</Badge>
              )}
              {user.isActive ? <Badge tone="emerald">Active</Badge> : <Badge tone="rose">Deactivated</Badge>}
            </div>
            <p className="mt-4 text-xs text-slate-400">Member since {formatDate(user.createdAt)}</p>
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader title="Account details" subtitle="Update your name and email" />
          <form onSubmit={handleSubmit(submit)} className="space-y-4">
            <Input label="Full name" icon={<UserCircle className="h-4 w-4" />} error={errors.name?.message} {...register('name')} />
            <Input label="Email" type="email" icon={<Mail className="h-4 w-4" />} error={errors.email?.message} {...register('email')} />
            <div className="border-t border-slate-100 pt-4">
              <p className="mb-3 text-sm font-medium text-slate-700">Change password</p>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Current password"
                  type="password"
                  icon={<Lock className="h-4 w-4" />}
                  placeholder="Required to change password"
                  error={errors.currentPassword?.message}
                  {...register('currentPassword')}
                />
                <Input
                  label="New password"
                  type="password"
                  icon={<Lock className="h-4 w-4" />}
                  placeholder="Leave blank to keep current"
                  error={errors.newPassword?.message}
                  {...register('newPassword')}
                />
              </div>
            </div>
            <div className="flex justify-end">
              <Button type="submit" loading={isSubmitting}>Save changes</Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
