import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { reportApi } from '../../lib/endpoints';
import { StatCard } from '../../components/ui/StatCard';
import { Card, CardHeader } from '../../components/ui/Card';
import { FullSpinner } from '../../components/ui/Spinner';
import { Badge } from '../../components/ui/Badge';
import {
  Users as UsersIcon,
  UserCheck,
  FileText,
  Send,
  Download,
  Link2,
  ShieldAlert,
  Activity,
} from 'lucide-react';
import type { DashboardStats, ActivityPoint, TopUser } from '../../types';
import { formatShortDate } from '../../lib/format';

export function AdminDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [trend, setTrend] = useState<ActivityPoint[]>([]);
  const [top, setTop] = useState<TopUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([reportApi.stats(), reportApi.activity(14), reportApi.topUsers(5)])
      .then(([s, t, u]) => {
        if (!active) return;
        setStats(s);
        setTrend(t);
        setTop(u);
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  if (loading || !stats) return <FullSpinner label="Loading dashboard…" />;

  const maxVal = Math.max(1, ...trend.flatMap((p) => [p.uploads, p.downloads]));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Welcome back, {user?.name.split(' ')[0]}</h1>
        <p className="mt-1 text-sm text-slate-500">System overview and recent activity at a glance.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total Users" value={stats.totalUsers} icon={UsersIcon} tone="sky" hint={`${stats.admins} admin(s)`} />
        <StatCard label="Active Users" value={stats.activeUsers} icon={UserCheck} tone="emerald" />
        <StatCard label="Files Uploaded" value={stats.filesUploaded} icon={FileText} tone="violet" />
        <StatCard label="Transfers" value={stats.transfers} icon={Send} tone="amber" hint="Blockchain blocks" />
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Downloads" value={stats.downloads} icon={Download} tone="sky" />
        <StatCard label="Blockchain Blocks" value={stats.totalBlocks} icon={Link2} tone="slate" />
        <StatCard label="Failed Integrity" value={stats.failedIntegrity} icon={ShieldAlert} tone="rose" hint="Tamper events" />
        <StatCard
          label="System Health"
          value={stats.failedIntegrity === 0 ? 'Healthy' : 'Attention'}
          icon={Activity}
          tone={stats.failedIntegrity === 0 ? 'emerald' : 'amber'}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Activity Trend" subtitle="Uploads and downloads over the last 14 days" />
          <div className="flex h-52 items-end gap-1.5">
            {trend.map((p) => (
              <div key={p.date} className="group flex flex-1 flex-col items-center gap-1.5">
                <div className="flex w-full flex-1 items-end justify-center gap-1">
                  <div
                    className="w-2.5 rounded-t bg-sky-500 transition group-hover:bg-sky-600"
                    style={{ height: `${(p.uploads / maxVal) * 100}%`, minHeight: p.uploads ? '4px' : '0' }}
                    title={`${p.uploads} uploads`}
                  />
                  <div
                    className="w-2.5 rounded-t bg-emerald-500 transition group-hover:bg-emerald-600"
                    style={{ height: `${(p.downloads / maxVal) * 100}%`, minHeight: p.downloads ? '4px' : '0' }}
                    title={`${p.downloads} downloads`}
                  />
                </div>
                <span className="text-[10px] text-slate-400">{formatShortDate(p.date).slice(0, 6)}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-4 text-xs text-slate-500">
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-sky-500" /> Uploads</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" /> Downloads</span>
          </div>
        </Card>

        <Card>
          <CardHeader title="Top Users" subtitle="Most active accounts" />
          <div className="space-y-3">
            {top.length === 0 && <p className="text-sm text-slate-500">No activity yet.</p>}
            {top.map((u, i) => (
              <div key={u.userId} className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-700">
                  {i + 1}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-900">{u.name}</p>
                  <p className="truncate text-xs text-slate-500">{u.email}</p>
                </div>
                <div className="flex gap-1.5">
                  <Badge tone="sky">{u.uploads} up</Badge>
                  <Badge tone="emerald">{u.downloads} down</Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
