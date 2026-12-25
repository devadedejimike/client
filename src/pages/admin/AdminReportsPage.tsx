import { useEffect, useState } from 'react';
import { BarChart3, TrendingUp, Users, FileText, Download, Link2, ShieldAlert } from 'lucide-react';
import { reportApi } from '../../lib/endpoints';
import { extractError } from '../../lib/api';
import { useToast } from '../../context/ToastContext';
import { Card, CardHeader } from '../../components/ui/Card';
import { StatCard } from '../../components/ui/StatCard';
import { FullSpinner } from '../../components/ui/Spinner';
import { Badge } from '../../components/ui/Badge';
import { formatShortDate } from '../../lib/format';
import type { DashboardStats, ActivityPoint, TopUser } from '../../types';

export function AdminReportsPage() {
  const { notify } = useToast();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [trend, setTrend] = useState<ActivityPoint[]>([]);
  const [top, setTop] = useState<TopUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([reportApi.stats(), reportApi.activity(30), reportApi.topUsers(10)])
      .then(([s, t, u]) => {
        if (!active) return;
        setStats(s);
        setTrend(t);
        setTop(u);
      })
      .catch((e) => notify(extractError(e), 'error'))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  if (loading || !stats) return <FullSpinner label="Generating report…" />;

  const maxVal = Math.max(1, ...trend.flatMap((p) => [p.uploads, p.downloads]));
  const totalUploads = trend.reduce((s, p) => s + p.uploads, 0);
  const totalDownloads = trend.reduce((s, p) => s + p.downloads, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Reports</h1>
        <p className="mt-1 text-sm text-slate-500">Aggregate statistics and trends across the platform.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total Users" value={stats.totalUsers} icon={Users} tone="sky" />
        <StatCard label="Files Uploaded" value={stats.filesUploaded} icon={FileText} tone="violet" />
        <StatCard label="Downloads" value={stats.downloads} icon={Download} tone="emerald" />
        <StatCard label="Blocks" value={stats.totalBlocks} icon={Link2} tone="amber" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="30-Day Activity" subtitle={`${totalUploads} uploads · ${totalDownloads} downloads`} />
          <div className="flex h-56 items-end gap-1">
            {trend.map((p) => (
              <div key={p.date} className="group flex flex-1 flex-col items-center gap-1">
                <div className="flex w-full flex-1 items-end justify-center gap-0.5">
                  <div
                    className="w-1.5 rounded-t bg-sky-500 transition group-hover:bg-sky-600"
                    style={{ height: `${(p.uploads / maxVal) * 100}%`, minHeight: p.uploads ? '3px' : '0' }}
                  />
                  <div
                    className="w-1.5 rounded-t bg-emerald-500 transition group-hover:bg-emerald-600"
                    style={{ height: `${(p.downloads / maxVal) * 100}%`, minHeight: p.downloads ? '3px' : '0' }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between">
            <div className="flex items-center gap-4 text-xs text-slate-500">
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-sky-500" /> Uploads</span>
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" /> Downloads</span>
            </div>
            <span className="text-xs text-slate-400">{formatShortDate(trend[0]?.date)} – {formatShortDate(trend[trend.length - 1]?.date)}</span>
          </div>
        </Card>

        <Card>
          <CardHeader title="Integrity" subtitle="Tamper detection" />
          <div className="flex flex-col items-center justify-center py-6">
            <div className={`flex h-20 w-20 items-center justify-center rounded-full ${stats.failedIntegrity === 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
              {stats.failedIntegrity === 0 ? <ShieldAlert className="h-9 w-9" /> : <ShieldAlert className="h-9 w-9" />}
            </div>
            <p className="mt-4 text-3xl font-semibold text-slate-900">{stats.failedIntegrity}</p>
            <p className="text-sm text-slate-500">integrity failures</p>
            <Badge tone={stats.failedIntegrity === 0 ? 'emerald' : 'rose'} className="mt-3">
              {stats.failedIntegrity === 0 ? 'All downloads verified' : 'Tampering detected'}
            </Badge>
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader title="Top Users" subtitle="Ranked by combined upload + download activity" action={<TrendingUp className="h-5 w-5 text-slate-400" />} />
        <div className="grid gap-3 sm:grid-cols-2">
          {top.map((u, i) => (
            <div key={u.userId} className="flex items-center gap-3 rounded-xl border border-slate-200 p-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white">{i + 1}</div>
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
          {top.length === 0 && <p className="text-sm text-slate-500">No user activity yet.</p>}
        </div>
      </Card>
    </div>
  );
}
