import { useEffect, useState } from 'react';
import { ScrollText, ChevronLeft, ChevronRight, Filter } from 'lucide-react';
import { auditApi } from '../../lib/endpoints';
import { extractError } from '../../lib/api';
import { useToast } from '../../context/ToastContext';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DataTable } from '../../components/ui/DataTable';
import { EmptyState } from '../../components/ui/EmptyState';
import { FullSpinner } from '../../components/ui/Spinner';
import { formatDate } from '../../lib/format';
import type { AuditLog, Paginated } from '../../types';

const actionTone: Record<string, 'sky' | 'emerald' | 'amber' | 'rose' | 'violet' | 'slate'> = {
  'auth.login': 'emerald',
  'file.upload': 'sky',
  'file.download': 'emerald',
  'file.delete': 'rose',
  'file.integrity_failed': 'rose',
  'user.create': 'violet',
  'user.update': 'amber',
  'user.delete': 'rose',
  'profile.update': 'amber',
};

export function AdminAuditLogsPage() {
  const { notify } = useToast();
  const [data, setData] = useState<Paginated<AuditLog> | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [action, setAction] = useState('');

  const load = (p: number, a: string) => {
    setLoading(true);
    auditApi
      .logs(p, 20, a || undefined)
      .then(setData)
      .catch((e) => notify(extractError(e), 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => load(1, ''), []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Audit Logs</h1>
        <p className="mt-1 text-sm text-slate-500">Every privileged action is recorded for traceability.</p>
      </div>

      <Card className="p-0">
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-4">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-slate-400" />
            <select
              className="input-base w-auto"
              value={action}
              onChange={(e) => {
                setAction(e.target.value);
                setPage(1);
                load(1, e.target.value);
              }}
            >
              <option value="">All actions</option>
              {Object.keys(actionTone).map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          </div>
          <Badge tone="slate">{data?.total ?? 0} events</Badge>
        </div>
        {loading ? (
          <FullSpinner />
        ) : !data || data.items.length === 0 ? (
          <EmptyState icon={<ScrollText className="h-6 w-6" />} title="No audit logs" description="Actions will be logged here as they happen." />
        ) : (
          <DataTable
            columns={[
              { key: 'action', header: 'Action', render: (l) => <Badge tone={actionTone[l.action] ?? 'slate'}>{l.action}</Badge> },
              {
                key: 'actor',
                header: 'Actor',
                render: (l) => (
                  <div className="text-xs">
                    <p className="text-slate-700">{l.actor?.email ?? 'system'}</p>
                    <p className="text-slate-400">{l.actorRole}</p>
                  </div>
                ),
              },
              { key: 'target', header: 'Target', render: (l) => <span className="font-mono text-xs text-slate-500">{l.target || '-'}</span> },
              { key: 'ip', header: 'IP', render: (l) => <span className="font-mono text-xs text-slate-500">{l.ip}</span> },
              { key: 'time', header: 'Timestamp', render: (l) => <span className="text-xs text-slate-500">{formatDate(l.createdAt)}</span> },
            ]}
            data={data.items}
            rowKey={(l) => l.id}
          />
        )}
        {data && data.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 p-4">
            <p className="text-xs text-slate-500">Page {data.page} of {data.totalPages}</p>
            <div className="flex gap-1">
              <Button variant="secondary" icon={ChevronLeft} disabled={!data.hasPrev} onClick={() => { setPage(page - 1); load(page - 1, action); }}>Prev</Button>
              <Button variant="secondary" disabled={!data.hasNext} onClick={() => { setPage(page + 1); load(page + 1, action); }}>Next <ChevronRight className="h-4 w-4" /></Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
