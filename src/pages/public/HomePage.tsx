import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Lock,
  FileCheck,
  Link2,
  UserCheck,
  ScrollText,
  ArrowRight,
  Upload,
  KeyRound,
  Download,
  Send,
} from 'lucide-react';

const features = [
  { icon: Lock, title: 'AES-256 file encryption', desc: 'Every file is encrypted before it is stored on the server.' },
  { icon: FileCheck, title: 'SHA-256 integrity verification', desc: 'Files are checked for tampering before they can be downloaded.' },
  { icon: Link2, title: 'Private blockchain records', desc: 'Every transfer is written to a private, verifiable transaction ledger.' },
  { icon: UserCheck, title: 'Recipient-only file access', desc: 'Only the person you sent the file to can decrypt and download it.' },
  { icon: ScrollText, title: 'Activity and audit tracking', desc: 'Uploads, downloads, and denied attempts are all recorded.' },
];

const steps = [
  { icon: ShieldCheck, title: 'Sign in', desc: 'Log in to your account.' },
  { icon: Upload, title: 'Select a file and recipient', desc: 'Choose the file and the person who should receive it.' },
  { icon: Lock, title: 'Encryption and storage', desc: 'The file is encrypted and stored securely on the server.' },
  { icon: Send, title: 'Recipient notified', desc: 'The file appears in the recipient\u2019s received files list.' },
  { icon: KeyRound, title: 'Recipient decrypts', desc: 'The recipient starts the decryption when they are ready.' },
  { icon: Download, title: 'Download after verification', desc: 'Once integrity is confirmed, the file is available to download.' },
];

export function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-slate-900 text-white">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 20%, #38bdf8 0, transparent 40%), radial-gradient(circle at 80% 60%, #10b981 0, transparent 35%)',
          }}
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:py-28">
          <div className="animate-fade-in">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3 py-1 text-xs font-medium text-sky-200">
              <ShieldCheck className="h-3.5 w-3.5" /> Encrypted file transfer you can verify
            </span>
            <h1 className="mt-6 text-4xl font-semibold leading-tight sm:text-5xl">
              Send files with confidence.
            </h1>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-white/70">
              SecureTransfer encrypts your files, verifies them before download, and keeps a tamper-evident
              record of every transfer. Only the person you sent the file to can open it.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/login" className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-100">
                Get Started <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/how-it-works"
                className="inline-flex items-center gap-2 rounded-lg border border-white/25 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Learn How It Works
              </Link>
            </div>
          </div>

          {/* Simple diagram */}
          <div className="relative animate-fade-in">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur">
              <div className="flex items-center justify-between gap-3">
                <div className="flex flex-col items-center gap-2 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sky-500/20 text-sky-300">
                    <Upload className="h-6 w-6" />
                  </div>
                  <span className="text-xs text-white/70">You upload</span>
                </div>
                <div className="h-px flex-1 bg-gradient-to-r from-sky-400/50 to-emerald-400/50" />
                <div className="flex flex-col items-center gap-2 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-white">
                    <Lock className="h-6 w-6" />
                  </div>
                  <span className="text-xs text-white/70">Encrypted</span>
                </div>
                <div className="h-px flex-1 bg-gradient-to-r from-emerald-400/50 to-sky-400/50" />
                <div className="flex flex-col items-center gap-2 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">
                    <Download className="h-6 w-6" />
                  </div>
                  <span className="text-xs text-white/70">They download</span>
                </div>
              </div>
              <div className="mt-6 rounded-xl border border-white/10 bg-slate-900/60 p-4">
                <p className="text-xs font-medium text-white/60">Blockchain record</p>
                <p className="mt-1 font-mono text-xs text-emerald-300">
                  block #128 &middot; sha256: 9f2c&hellip;a41b &middot; status: confirmed
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Product overview */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-semibold text-slate-900">What SecureTransfer does</h2>
          <p className="mt-4 leading-relaxed text-slate-600">
            Sending a file by email or a shared folder means giving up control. Anyone with access to that
            inbox or folder can open the file, and you have no reliable way to prove what happened to it.
          </p>
          <p className="mt-4 leading-relaxed text-slate-600">
            SecureTransfer solves this. Files are encrypted before they are stored, and they stay encrypted
            until the person you sent them to deliberately decrypts them. Before any download, the system
            checks the file has not been changed. Every transfer is also recorded on a private blockchain, so
            there is a history you can check rather than have to take on trust.
          </p>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-slate-50 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-semibold text-slate-900">How it works</h2>
            <p className="mt-4 text-slate-600">
              Six steps from upload to download. The file stays locked the whole way through until the
              recipient starts the decryption.
            </p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {steps.map((s, i) => (
              <div
                key={s.title}
                className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-sky-200 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-900 text-white transition group-hover:bg-sky-600">
                    <s.icon className="h-5 w-5" />
                  </div>
                  <span className="font-mono text-xs text-slate-300">{String(i + 1).padStart(2, '0')}</span>
                </div>
                <h3 className="mt-4 font-semibold text-slate-900">{s.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{s.desc}</p>
              </div>
            ))}
          </div>
          <div className="mt-8">
            <Link to="/how-it-works" className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 transition hover:text-sky-800">
              See the detailed process <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Security features */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-semibold text-slate-900">Security features</h2>
          <p className="mt-4 text-slate-600">
            Five protections work together on every file transfer.
          </p>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="rounded-2xl border border-slate-200 p-6 transition hover:shadow-md">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-semibold text-slate-900">{f.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Why use this system */}
      <section className="bg-slate-50 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-3xl font-semibold text-slate-900">Why use this system?</h2>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            <div>
              <h3 className="font-semibold text-slate-900">You stay in control</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Sent files stay locked. Nobody else, including server administrators, can download the
                contents. Only the recipient can decrypt.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">Tampering gets caught</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                If a stored file has been modified or corrupted, the integrity check fails and the download
                is blocked.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">Real records, not promises</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Transfers and downloads are logged and written to a private blockchain, so the history can be
                checked at any time.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-slate-900 py-20 text-white">
        <div className="mx-auto max-w-6xl px-4 text-center sm:px-6">
          <h2 className="text-3xl font-semibold">Ready to send files securely?</h2>
          <p className="mx-auto mt-4 max-w-xl text-white/70">
            Sign in to access the platform and start transferring files with encryption and verification
            built in.
          </p>
          <Link
            to="/login"
            className="mt-8 inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
          >
            Access the Platform <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
