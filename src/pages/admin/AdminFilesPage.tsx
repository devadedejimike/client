import { useEffect, useState } from 'react';
import { FileText, Search, Trash2, Lock, ShieldCheck, ShieldAlert, Loader2, AlertCircle } from 'lucide-react';
import { fileApi } from '../../lib/endpoints';
import { extractError } from '../../lib/api';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DataTable } from '../../components/ui/DataTable';
import { EmptyState } from '../../components/ui/EmptyState';
import { FullSpinner } from '../../components/ui/Spinner';
import { Modal } from '../../components/ui/Modal';
import { formatBytes, formatDate, truncateMiddle } from '../../lib/format';
import type { FileRecord } from '../../types';

export function AdminFilesPage() {
  const { notify } = useToast();
  const { user } = useAuth();
  const [files, setFiles] = useState<FileRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [deleting, setDeleting] = useState<FileRecord | null>(null);

  const load = () => {
    setLoading(true);
    fileApi
      .all()
      .then(setFiles)
      .catch((e) => notify(extractError(e), 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const filtered = files.filter(
    (f) =>
      f.originalName.toLowerCase().includes(query.toLowerCase()) ||
      f.sender?.email?.toLowerCase().includes(query.toLowerCase()) ||
      f.recipient?.email?.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Files</h1>
        <p className="mt-1 text-sm text-slate-500">All files transferred through the system.</p>
      </div>

      <Card className="p-0">
        <div className="flex items-center justify-between border-b border-slate-100 p-4">
          <div className="relative w-full max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input className="input-base pl-9" placeholder="Search files…" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <Badge tone="slate">{filtered.length}</Badge>
        </div>
        {loading ? (
          <FullSpinner />
        ) : filtered.length === 0 ? (
          <EmptyState icon={<FileText className="h-6 w-6" />} title="No files yet" description="Files will appear here once users start transferring." />
        ) : (
          <DataTable
            columns={[
              {
                key: 'name',
                header: 'File',
                render: (f) => (
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                      <FileText className="h-4.5 w-4.5" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-900">{f.originalName}</p>
                      <p className="text-xs text-slate-500">{formatBytes(f.size)} · {truncateMiddle(f.fileHash, 10, 6)}</p>
                    </div>
                  </div>
                ),
              },
              { key: 'sender', header: 'Sender', render: (f) => <span className="text-sm text-slate-700">{f.sender?.email ?? '-'}</span> },
              { key: 'recipient', header: 'Recipient', render: (f) => <span className="text-sm text-slate-700">{f.recipient?.email ?? '-'}</span> },
              {
                key: 'status',
                header: 'Status',
                render: (f) => (f.downloadedAt ? <Badge tone="emerald">Downloaded</Badge> : <Badge tone="amber">Pending</Badge>),
              },
              { key: 'created', header: 'Uploaded', render: (f) => <span className="text-xs text-slate-500">{formatDate(f.createdAt)}</span> },
              {
                key: 'actions',
                header: '',
                className: 'text-right',
                render: (f) => (
                  <div className="flex justify-end gap-1">
                    {user?.role === 'admin' && (
                      <button onClick={() => setDeleting(f)} className="btn-ghost px-2 py-1.5 text-rose-600 hover:bg-rose-50" title="Delete">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ),
              },
            ]}
            data={filtered}
            rowKey={(f) => f.id}
          />
        )}
      </Card>

      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
        <AlertCircle className="h-5 w-5 shrink-0 text-amber-600" />
        <p className="text-sm text-amber-800">
          Files remain encrypted and locked until the intended recipient initiates decryption. Administrators can view metadata and transfer activity but cannot download or decrypt transferred files.
        </p>
      </div>

      {deleting && (
        <Modal
          open
          title="Delete file"
          description="The encrypted file on disk and its records will be removed."
          onClose={() => setDeleting(null)}
          size="sm"
          footer={
            <>
              <Button variant="secondary" onClick={() => setDeleting(null)}>Cancel</Button>
              <Button
                variant="danger"
                onClick={async () => {
                  try {
                    await fileApi.remove(deleting.id);
                    notify('File deleted', 'success');
                    setDeleting(null);
                    load();
                  } catch (e) {
                    notify(extractError(e), 'error');
                  }
                }}
              >
                Delete
              </Button>
            </>
          }
        >
          <p className="text-sm text-slate-600">
            Delete <span className="font-semibold text-slate-900">{deleting.originalName}</span>?
          </p>
        </Modal>
      )}
    </div>
  );
}
