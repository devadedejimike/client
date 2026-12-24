import { Link } from 'react-router-dom';
import { ShieldCheck, ArrowLeft } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 p-6 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-500">
        <ShieldCheck className="h-7 w-7" />
      </div>
      <p className="text-4xl font-semibold text-slate-900">404</p>
      <p className="text-sm text-slate-500">The page you're looking for doesn't exist.</p>
      <Link to="/" className="btn-primary mt-2">
        <ArrowLeft className="h-4 w-4" /> Back to home
      </Link>
    </div>
  );
}
