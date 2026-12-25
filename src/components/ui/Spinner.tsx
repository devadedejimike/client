import { Loader2 } from 'lucide-react';

export function Spinner({ className }: { className?: string }) {
  return <Loader2 className={`h-5 w-5 animate-spin text-sky-600 ${className ?? ''}`} />;
}

export function FullSpinner({ label }: { label?: string }) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3">
      <Spinner className="h-7 w-7" />
      {label && <p className="text-sm text-slate-500">{label}</p>}
    </div>
  );
}
