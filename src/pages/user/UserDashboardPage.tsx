import { useEffect, useState } from 'react';
import { Send, Inbox, FileText, Download as DownloadIcon, Upload as UploadIcon, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { fileApi } from '../../lib/endpoints';
import { extractError } from '../../lib/api';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { Card, CardHeader } from '../../components/ui/Card';
import { StatCard } from '../../components/ui/StatCard';
import { FullSpinner } from '../../components/ui/Spinner';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { formatBytes, formatDate, truncateMiddle } from '../../lib/format';
import type { FileRecord } from '../../types';

export function UserDashboardPage() {
  const { user } = useAuth();
  const { notify } = useToast();
  const [sent, setSent] = useState<FileRecord[]>([]);
  const [received, setReceived] = useState<FileRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([fileApi.sent(), fileApi.received()])
      .then(([s, r]) => {
        if (!active) return;
        setSent(s);
        setReceived(r);
      })
      .catch((e) => notify(extractError(e), 'error'))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  if (loading) return <FullSpinner label="Loading dashboard…" />;

  const pending = received.filter((f) => !f.downloadedAt);
  const recentReceived = received.slice(0, 5);
  const recentSent = sent.slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Welcome, {user?.name.split(' ')[0]}</h1>
          <p className="mt-1 text-sm text-slate-500">Transfer files securely with end-to-end encryption.</p>
        </div>
        <Link to="/upload">
          <Button icon={UploadIcon}>Upload a file</Button>
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Files Sent" value={sent.length} icon={Send} tone="sky" />
        <StatCard label="Files Received" value={received.length} icon={Inbox} tone="violet" />
        <StatCard label="Pending" value={pending.length} icon={FileText} tone="amber" hint="Awaiting download" />
        <StatCard label="Downloaded" value={received.length - pending.length} icon={DownloadIcon} tone="emerald" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-0">
          <CardHeader title="Recent received" action={<Link to="/received" className="btn-ghost text-xs">View all <ArrowRight className="h-3.5 w-3.5" /></Link>} />
          {recentReceived.length === 0 ? (
            <EmptyState icon={<Inbox className="h-6 w-6" />} title="Nothing yet" description="Files sent to you will appear here." className="py-10" />
          ) : (
            <div className="divide-y divide-slate-100">
              {recentReceived.map((f) => (
                <div key={f.id} className="flex items-center gap-3 px-5 py-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                    <FileText className="h-4.5 w-4.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-900">{f.originalName}</p>
                    <p className="text-xs text-slate-500">From {f.sender?.email ?? '-'} · {formatBytes(f.size)}</p>
                  </div>
                  {f.downloadedAt ? <Badge tone="emerald">Downloaded</Badge> : <Badge tone="amber">New</Badge>}
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-0">
          <CardHeader title="Recent sent" action={<Link to="/sent" className="btn-ghost text-xs">View all <ArrowRight className="h-3.5 w-3.5" /></Link>} />
          {recentSent.length === 0 ? (
            <EmptyState icon={<Send className="h-6 w-6" />} title="Nothing sent yet" description="Upload a file to get started." className="py-10" />
          ) : (
            <div className="divide-y divide-slate-100">
              {recentSent.map((f) => (
                <div key={f.id} className="flex items-center gap-3 px-5 py-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                    <FileText className="h-4.5 w-4.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-900">{f.originalName}</p>
                    <p className="text-xs text-slate-500">To {f.recipient?.email ?? '-'} · {formatDate(f.createdAt)}</p>
                  </div>
                  <span className="font-mono text-xs text-slate-400">{truncateMiddle(f.fileHash, 6, 4)}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
