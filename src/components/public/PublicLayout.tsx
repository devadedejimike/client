import { ReactNode, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { ShieldCheck, Menu, X } from 'lucide-react';
import { cn } from '../../lib/cn';

const links = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/security', label: 'Security' },
  { to: '/contact', label: 'Contact' },
];

export function PublicLayout() {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5" onClick={() => setOpen(false)}>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <span className="text-base font-semibold text-slate-900">SecureTransfer</span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'rounded-lg px-3 py-2 text-sm font-medium transition',
                    isActive ? 'text-slate-900' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                  )
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            <Link to="/login" className="btn-ghost">Login</Link>
            <Link to="/login" className="btn-primary">Get Started</Link>
          </div>

          <button className="md:hidden" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu">
            {open ? <X className="h-6 w-6 text-slate-700" /> : <Menu className="h-6 w-6 text-slate-700" />}
          </button>
        </div>

        {open && (
          <div className="border-t border-slate-200 bg-white px-4 pb-4 pt-2 md:hidden animate-fade-in">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/'}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'block rounded-lg px-3 py-2.5 text-sm font-medium transition',
                    isActive ? 'bg-slate-100 text-slate-900' : 'text-slate-600 hover:bg-slate-50',
                  )
                }
              >
                {l.label}
              </NavLink>
            ))}
            <div className="mt-3 flex gap-2 border-t border-slate-100 pt-3">
              <Link to="/login" className="btn-secondary flex-1" onClick={() => setOpen(false)}>Login</Link>
              <Link to="/login" className="btn-primary flex-1" onClick={() => setOpen(false)}>Get Started</Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <span className="text-sm font-semibold text-slate-900">SecureTransfer</span>
            </div>
            <p className="mt-3 max-w-xs text-sm text-slate-500">
              Encrypted file transfer with integrity verification and a verifiable record of every transaction.
            </p>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">Pages</p>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              {links.map((l) => (
                <li key={l.to}><Link to={l.to} className="transition hover:text-slate-900">{l.label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">Access</p>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li><Link to="/login" className="transition hover:text-slate-900">Login</Link></li>
              <li><Link to="/login" className="transition hover:text-slate-900">Get Started</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-slate-200 py-4 text-center text-xs text-slate-400">
          &copy; {new Date().getFullYear()} SecureTransfer. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
