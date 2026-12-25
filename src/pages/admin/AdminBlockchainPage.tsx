import { useEffect, useState } from 'react';
import { Link2, ShieldCheck, Search, ChevronLeft, ChevronRight, Boxes } from 'lucide-react';
import { blockchainApi } from '../../lib/endpoints';
import { extractError } from '../../lib/api';
import { useToast } from '../../context/ToastContext';
import { Card, CardHeader } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DataTable } from '../../components/ui/DataTable';
import { EmptyState } from '../../components/ui/EmptyState';
import { FullSpinner } from '../../components/ui/Spinner';
import { truncateMiddle, formatDate } from '../../lib/format';
import type { Block, BlockchainValidation } from '../../types';

export function AdminBlockchainPage() {
  const { notify } = useToast();
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [query, setQuery] = useState('');
  const [validation, setValidation] = useState<BlockchainValidation | null>(null);
  const [validating, setValidating] = useState(false);

  const load = (p: number) => {
    setLoading(true);
    blockchainApi
      .history(p, 20)
      .then((r) => {
        setBlocks(r.blocks);
        setPage(r.page);
        setTotalPages(r.totalPages);
        setTotal(r.total);
      })
      .catch((e) => notify(extractError(e), 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => load(1), []);

  const runValidation = async () => {
    setValidating(true);
    try {
      const v = await blockchainApi.validate();
      setValidation(v);
      notify(v.valid ? `Blockchain valid - ${v.totalBlocks} blocks` : `Blockchain INVALID - broken at block ${v.brokenAt}`, v.valid ? 'success' : 'error');
    } catch (e) {
      notify(extractError(e), 'error');
    } finally {
      setValidating(false);
    }
  };

  const filtered = blocks.filter(
    (b) =>
      b.fileHash.toLowerCase().includes(query.toLowerCase()) ||
      b.currentHash.toLowerCase().includes(query.toLowerCase()) ||
      String(b.blockNumber).includes(query),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Blockchain Ledger</h1>
          <p className="mt-1 text-sm text-slate-500">Immutable record of every file transfer, mined with proof-of-work.</p>
        </div>
        <Button variant="secondary" icon={ShieldCheck} onClick={runValidation} loading={validating}>
          Validate chain
        </Button>
      </div>

      {validation && (
        <div
          className={`flex items-center gap-3 rounded-xl border p-4 ${
            validation.valid ? 'border-emerald-200 bg-emerald-50' : 'border-rose-200 bg-rose-50'
          }`}
        >
          {validation.valid ? (
            <ShieldCheck className="h-5 w-5 text-emerald-600" />
          ) : (
            <Link2 className="h-5 w-5 text-rose-600" />
          )}
          <div className="flex-1">
            <p className={`text-sm font-medium ${validation.valid ? 'text-emerald-800' : 'text-rose-800'}`}>
              {validation.valid ? 'Blockchain is valid' : 'Blockchain validation failed'}
            </p>
            <p className={`text-xs ${validation.valid ? 'text-emerald-700' : 'text-rose-700'}`}>
              {validation.totalBlocks} blocks checked{validation.brokenAt ? ` · broken at block #${validation.brokenAt}` : ''}
            </p>
          </div>
        </div>
      )}

      <Card className="p-0">
        <div className="flex items-center justify-between border-b border-slate-100 p-4">
          <div className="relative w-full max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input className="input-base pl-9" placeholder="Search by hash or block #" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <Badge tone="slate">{total} blocks</Badge>
        </div>
        {loading ? (
          <FullSpinner />
        ) : filtered.length === 0 ? (
          <EmptyState icon={<Boxes className="h-6 w-6" />} title="No blocks yet" description="Blocks are created when files are transferred." />
        ) : (
          <DataTable
            columns={[
              { key: 'num', header: 'Block', render: (b) => <span className="font-mono font-semibold text-slate-900">#{b.blockNumber}</span> },
              { key: 'hash', header: 'Hash', render: (b) => <span className="font-mono text-xs text-slate-600">{truncateMiddle(b.currentHash, 14, 10)}</span> },
              { key: 'prev', header: 'Previous', render: (b) => <span className="font-mono text-xs text-slate-400">{truncateMiddle(b.previousHash, 10, 6)}</span> },
              { key: 'fileHash', header: 'File Hash', render: (b) => <span className="font-mono text-xs text-slate-600">{truncateMiddle(b.fileHash, 10, 6)}</span> },
              {
                key: 'parties',
                header: 'Transfer',
                render: (b) => (
                  <div className="text-xs">
                    <p className="text-slate-700">{b.sender?.email ?? '-'}</p>
                    <p className="text-slate-400">→ {b.recipient?.email ?? '-'}</p>
                  </div>
                ),
              },
              {
                key: 'status',
                header: 'Status',
                render: (b) => <Badge tone={b.status === 'confirmed' ? 'emerald' : b.status === 'failed' ? 'rose' : 'amber'}>{b.status}</Badge>,
              },
              { key: 'time', header: 'Timestamp', render: (b) => <span className="text-xs text-slate-500">{formatDate(new Date(b.timestamp))}</span> },
            ]}
            data={filtered}
            rowKey={(b) => b.id}
          />
        )}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 p-4">
            <p className="text-xs text-slate-500">Page {page} of {totalPages}</p>
            <div className="flex gap-1">
              <Button variant="secondary" icon={ChevronLeft} disabled={page <= 1} onClick={() => load(page - 1)}>Prev</Button>
              <Button variant="secondary" disabled={page >= totalPages} onClick={() => load(page + 1)}>Next <ChevronRight className="h-4 w-4" /></Button>
            </div>
          </div>
        )}
      </Card>

      <Card>
        <CardHeader title="How the private blockchain works" subtitle="Each transfer becomes a mined block" />
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { t: 'Proof-of-Work', d: 'Each block is mined by finding a hash starting with two zeros (difficulty 2).' },
            { t: 'Chained by hash', d: 'Every block stores the previous block\'s hash, making tampering detectable.' },
            { t: 'Integrity binding', d: 'The file\'s SHA-256 hash is embedded in the block, binding content to the ledger.' },
          ].map((f) => (
            <div key={f.t} className="rounded-xl border border-slate-200 p-4">
              <p className="text-sm font-semibold text-slate-900">{f.t}</p>
              <p className="mt-1 text-xs text-slate-500">{f.d}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
