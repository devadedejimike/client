import { useEffect, useState } from 'react';
import { Download, ChevronLeft, ChevronRight, ShieldCheck, ShieldAlert } from 'lucide-react';
import { auditApi } from '../../lib/endpoints';
import { extractError } from '../../lib/api';
import { useToast } from '../../context/ToastContext';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DataTable } from '../../components/ui/DataTable';
import { EmptyState } from '../../components/ui/EmptyState';
import { FullSpinner } from '../../components/ui/Spinner';
import { formatBytes, formatDate } from '../../lib/format';
import type { DownloadRecord, Paginated } from '../../types';

export function AdminDownloadsPage() {
  const { notify } = useToast();
  const [data, setData] = useState<Paginated<DownloadRecord> | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  const load = (p: number) => {
    setLoading(true);
    auditApi
      .downloads(p, 20)
      .then(setData)
      .catch((e) => notify(extractError(e), 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => load(1), []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Download History</h1>
        <p className="mt-1 text-sm text-slate-500">Track every file download and its integrity verification result.</p>
      </div>

      <Card className="p-0">
        <div className="flex items-center justify-between border-b border-slate-100 p-4">
          <Badge tone="slate">{data?.total ?? 0} downloads</Badge>
        </div>
        {loading ? (
          <FullSpinner />
        ) : !data || data.items.length === 0 ? (
          <EmptyState icon={<Download className="h-6 w-6" />} title="No downloads yet" description="Download events will appear here." />
        ) : (
          <DataTable
            columns={[
              {
                key: 'file',
                header: 'File',
                render: (d) => <span className="font-medium text-slate-900">{d.file?.originalName ?? '-'}</span>,
              },
              { key: 'user', header: 'Downloaded by', render: (d) => <span className="text-sm text-slate-700">{d.user?.email ?? '-'}</span> },
              { key: 'size', header: 'Size', render: (d) => <span className="text-xs text-slate-500">{formatBytes(d.fileSize)}</span> },
              {
                key: 'integrity',
                header: 'Integrity',
                render: (d) =>
                  d.integrityVerified ? (
                    <Badge tone="emerald"><ShieldCheck className="h-3 w-3" /> Verified</Badge>
                  ) : (
                    <Badge tone="rose"><ShieldAlert className="h-3 w-3" /> Failed</Badge>
                  ),
              },
              { key: 'ip', header: 'IP', render: (d) => <span className="font-mono text-xs text-slate-500">{d.ip}</span> },
              { key: 'time', header: 'Timestamp', render: (d) => <span className="text-xs text-slate-500">{formatDate(d.createdAt)}</span> },
            ]}
            data={data.items}
            rowKey={(d) => d.id}
          />
        )}
        {data && data.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 p-4">
            <p className="text-xs text-slate-500">Page {data.page} of {data.totalPages}</p>
            <div className="flex gap-1">
              <Button variant="secondary" icon={ChevronLeft} disabled={!data.hasPrev} onClick={() => { setPage(page - 1); load(page - 1); }}>Prev</Button>
              <Button variant="secondary" disabled={!data.hasNext} onClick={() => { setPage(page + 1); load(page + 1); }}>Next <ChevronRight className="h-4 w-4" /></Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
