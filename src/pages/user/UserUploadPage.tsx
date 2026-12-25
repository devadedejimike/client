import { useEffect, useState, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { UploadCloud, FileText, X, Lock, ArrowRight, CheckCircle2, Link2 } from 'lucide-react';
import { fileApi, userApi } from '../../lib/endpoints';
import { extractError } from '../../lib/api';
import { useToast } from '../../context/ToastContext';
import { Card, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Select, Textarea } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { FullSpinner } from '../../components/ui/Spinner';
import { formatBytes } from '../../lib/format';
import type { Recipient, FileRecord } from '../../types';

const schema = z.object({
  recipientId: z.string().min(1, 'Select a recipient'),
  description: z.string().max(500).optional(),
});
type FormData = z.infer<typeof schema>;

export function UserUploadPage() {
  const { notify } = useToast();
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [loadingRecipients, setLoadingRecipients] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<(FileRecord & { blockNumber: number; blockHash: string }) | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  useEffect(() => {
    userApi
      .recipients()
      .then(setRecipients)
      .catch((e) => notify(extractError(e), 'error'))
      .finally(() => setLoadingRecipients(false));
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const f = e.dataTransfer.files?.[0];
    if (f) setFile(f);
  }, []);

  const submit = async (data: FormData) => {
    if (!file) {
      notify('Please choose a file to upload', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('recipientId', data.recipientId);
      if (data.description) fd.append('description', data.description);
      const uploaded = await fileApi.upload(fd);
      setResult(uploaded);
      notify('File encrypted and transferred', 'success');
      reset();
      setFile(null);
    } catch (e) {
      notify(extractError(e), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingRecipients) return <FullSpinner label="Loading recipients…" />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Upload File</h1>
        <p className="mt-1 text-sm text-slate-500">Encrypt and transfer a file to another registered user.</p>
      </div>

      {result && (
        <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 animate-fade-in">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
          <div className="flex-1">
            <p className="text-sm font-semibold text-emerald-900">Transfer successful</p>
            <p className="mt-0.5 text-xs text-emerald-700">
              File encrypted with AES-256, hashed with SHA-256, and committed as block #{result.blockNumber} on the blockchain.
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Badge tone="emerald">Block #{result.blockNumber}</Badge>
              <Badge tone="sky">SHA-256 verified</Badge>
            </div>
          </div>
          <button onClick={() => setResult(null)} className="text-emerald-600 hover:text-emerald-800">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit(submit)} className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="File" subtitle="PDFs, documents, images, archives up to 20MB" />
          {!file ? (
            <label
              onDragOver={(e) => e.preventDefault()}
              onDrop={onDrop}
              className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center transition hover:border-sky-400 hover:bg-sky-50"
            >
              <UploadCloud className="h-10 w-10 text-slate-400" />
              <p className="mt-3 text-sm font-medium text-slate-700">Click to browse or drag a file here</p>
              <p className="mt-1 text-xs text-slate-400">Max 20MB · encryption happens server-side</p>
              <input type="file" className="hidden" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
            </label>
          ) : (
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-100 text-sky-600">
                <FileText className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-900">{file.name}</p>
                <p className="text-xs text-slate-500">{formatBytes(file.size)} · {file.type || 'unknown'}</p>
              </div>
              <button type="button" onClick={() => setFile(null)} className="btn-ghost px-2 py-1.5 text-slate-500">
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
          <div className="mt-5">
            <Textarea
              label="Description (optional)"
              rows={3}
              placeholder="Add context for the recipient…"
              error={errors.description?.message}
              {...register('description')}
            />
          </div>
        </Card>

        <Card>
          <CardHeader title="Recipient" subtitle="Choose a registered user" />
          <Select label="Send to" error={errors.recipientId?.message} {...register('recipientId')}>
            <option value="">Select a recipient…</option>
            {recipients.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name} - {r.email}
              </option>
            ))}
          </Select>
          {recipients.length === 0 && (
            <p className="mt-2 text-xs text-amber-600">No other active users available. Ask an admin to create one.</p>
          )}

          <div className="mt-6 space-y-3">
            <div className="flex items-center gap-2 rounded-lg bg-slate-50 p-3">
              <Lock className="h-4 w-4 text-slate-400" />
              <p className="text-xs text-slate-600">AES-256-CBC encryption at rest</p>
            </div>
            <div className="flex items-center gap-2 rounded-lg bg-slate-50 p-3">
              <Link2 className="h-4 w-4 text-slate-400" />
              <p className="text-xs text-slate-600">Recorded on the private blockchain</p>
            </div>
          </div>

          <Button type="submit" className="mt-6 w-full" loading={submitting} icon={submitting ? undefined : ArrowRight}>
            Encrypt & transfer
          </Button>
        </Card>
      </form>
    </div>
  );
}
