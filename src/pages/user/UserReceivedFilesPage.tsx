import { useEffect, useState } from 'react';
import { Inbox, FileText, Search, Lock, ShieldCheck, ShieldAlert, Loader2 } from 'lucide-react';
import { fileApi } from '../../lib/endpoints';
import { extractError } from '../../lib/api';
import { useToast } from '../../context/ToastContext';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { DataTable } from '../../components/ui/DataTable';
import { EmptyState } from '../../components/ui/EmptyState';
import { FullSpinner } from '../../components/ui/Spinner';
import { formatBytes, formatDate, truncateMiddle } from '../../lib/format';
import type { FileRecord } from '../../types';

const DECRYPT_STAGES = [
  'Preparing your file...',
  'Verifying file integrity...',
  'Decrypting file...',
  'Preparing your download...',
];

const statusBadge = (f: FileRecord) => {
  switch (f.status) {
    case 'downloaded':
      return <Badge tone="emerald"><ShieldCheck className="h-3 w-3" /> Downloaded</Badge>;
    case 'integrity_failed':
      return <Badge tone="rose"><ShieldAlert className="h-3 w-3" /> Integrity failed</Badge>;
    case 'decrypting':
      return <Badge tone="sky"><Loader2 className="h-3 w-3 animate-spin" /> Decrypting</Badge>;
    default:
      return <Badge tone="amber"><Lock className="h-3 w-3" /> Locked</Badge>;
  }
};

export function UserReceivedFilesPage() {
  const { notify } = useToast();
  const [files, setFiles] = useState<FileRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [decryptingId, setDecryptingId] = useState<string | null>(null);
  const [stage, setStage] = useState(0);

  const load = () => {
    setLoading(true);
    fileApi
      .received()
      .then(setFiles)
      .catch((e) => notify(extractError(e), 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  useEffect(() => {
    if (decryptingId === null) return;
    const t = setInterval(() => setStage((s) => Math.min(s + 1, DECRYPT_STAGES.length - 1)), 700);
    return () => clearInterval(t);
  }, [decryptingId]);

  const filtered = files.filter(
    (f) => f.originalName.toLowerCase().includes(query.toLowerCase()) || f.sender?.email?.toLowerCase().includes(query.toLowerCase()),
  );

  const handleDecrypt = async (file: FileRecord) => {
    if (decryptingId !== null) return;
    setDecryptingId(file.id);
    setStage(0);
    try {
      const res = await fetch(`${fileApi.decryptUrl(file.id)}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${localStorage.getItem('sft_token')}` },
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.message ?? 'Decryption failed');
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.originalName;
      a.click();
      URL.revokeObjectURL(url);
      notify('File decrypted successfully. Integrity verified.', 'success');
      load();
    } catch (e) {
      notify(extractError(e), 'error');
    } finally {
      setDecryptingId(null);
      setStage(0);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Received Files</h1>
        <p className="mt-1 text-sm text-slate-500">Files other users have sent to you. Files stay encrypted until you decrypt them.</p>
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
          <EmptyState icon={<Inbox className="h-6 w-6" />} title="Inbox is empty" description="Files sent to you will appear here." />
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
              { key: 'from', header: 'Sender', render: (f) => <span className="text-sm text-slate-700">{f.sender?.email ?? '-'}</span> },
              { key: 'desc', header: 'Description', render: (f) => <span className="text-xs text-slate-500">{f.description || '-'}</span> },
              { key: 'status', header: 'Status', render: statusBadge },
              { key: 'time', header: 'Received', render: (f) => <span className="text-xs text-slate-500">{formatDate(f.createdAt)}</span> },
              {
                key: 'actions',
                header: '',
                className: 'text-right',
                render: (f) =>
                  decryptingId === f.id ? (
                    <span className="inline-flex items-center gap-2 text-xs font-medium text-sky-700">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {DECRYPT_STAGES[stage]}
                    </span>
                  ) : f.status === 'integrity_failed' ? (
                    <span className="text-xs text-rose-600">Integrity check failed</span>
                  ) : (
                    <button
                      onClick={() => handleDecrypt(f)}
                      disabled={decryptingId !== null}
                      className="btn-ghost px-2 py-1.5 text-sky-600 hover:bg-sky-50 disabled:opacity-40"
                    >
                      <Lock className="h-4 w-4" />
                      Decrypt File
                    </button>
                  ),
              },
            ]}
            data={filtered}
            rowKey={(f) => f.id}
          />
        )}
      </Card>
    </div>
  );
}
