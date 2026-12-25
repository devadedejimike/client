import { useEffect, useState } from 'react';
import { Send, FileText, Search, Trash2, Lock } from 'lucide-react';
import { fileApi } from '../../lib/endpoints';
import { extractError } from '../../lib/api';
import { useToast } from '../../context/ToastContext';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DataTable } from '../../components/ui/DataTable';
import { EmptyState } from '../../components/ui/EmptyState';
import { FullSpinner } from '../../components/ui/Spinner';
import { Modal } from '../../components/ui/Modal';
import { formatBytes, formatDate, truncateMiddle } from '../../lib/format';
import type { FileRecord } from '../../types';

export function UserSentFilesPage() {
  const { notify } = useToast();
  const [files, setFiles] = useState<FileRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [deleting, setDeleting] = useState<FileRecord | null>(null);

  const load = () => {
    setLoading(true);
    fileApi
      .sent()
      .then(setFiles)
      .catch((e) => notify(extractError(e), 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const filtered = files.filter(
    (f) => f.originalName.toLowerCase().includes(query.toLowerCase()) || f.recipient?.email?.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Sent Files</h1>
        <p className="mt-1 text-sm text-slate-500">Files you have encrypted and transferred.</p>
      </div>

      <Card className="p-0">
        <div className="flex items-center justify-between border-b border-slate-100 p-4">
          <div className="relative w-full max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input className="input-base pl-9" placeholder="Search…" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <Badge tone="slate">{filtered.length}</Badge>
        </div>
        {loading ? (
          <FullSpinner />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<Send className="h-6 w-6" />}
            title="No sent files"
            description="Upload a file to start transferring."
            action={<Button icon={Send} onClick={() => (window.location.href = '/upload')}>Upload file</Button>}
          />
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
                      <p className="text-xs text-slate-500">{formatBytes(f.size)} · {truncateMiddle(f.fileHash, 8, 6)}</p>
                    </div>
                  </div>
                ),
              },
              { key: 'to', header: 'Recipient', render: (f) => <span className="text-sm text-slate-700">{f.recipient?.email ?? '-'}</span> },
              { key: 'desc', header: 'Description', render: (f) => <span className="text-xs text-slate-500">{f.description || '-'}</span> },
              {
                key: 'status',
                header: 'Status',
                render: (f) =>
                  f.status === 'downloaded' ? <Badge tone="emerald">Downloaded</Badge> : <Badge tone="amber"><Lock className="h-3 w-3" /> Locked</Badge>,
              },
              { key: 'time', header: 'Sent', render: (f) => <span className="text-xs text-slate-500">{formatDate(f.createdAt)}</span> },
              {
                key: 'actions',
                header: '',
                className: 'text-right',
                render: (f) => (
                  <button onClick={() => setDeleting(f)} className="btn-ghost px-2 py-1.5 text-rose-600 hover:bg-rose-50" title="Delete">
                    <Trash2 className="h-4 w-4" />
                  </button>
                ),
              },
            ]}
            data={filtered}
            rowKey={(f) => f.id}
          />
        )}
      </Card>

      {deleting && (
        <Modal
          open
          title="Delete sent file"
          description="The encrypted file and its records will be removed."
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
          <p className="text-sm text-slate-600">Delete <span className="font-semibold text-slate-900">{deleting.originalName}</span>?</p>
        </Modal>
      )}
    </div>
  );
}
