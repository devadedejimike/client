import { Link } from 'react-router-dom';
import {
  LogIn,
  FileUp,
  Lock,
  Link2,
  Bell,
  KeyRound,
  FileCheck,
  Download,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

const stages = [
  {
    icon: LogIn,
    title: '1. User authentication',
    desc: 'You sign in with your email and password. Every request to the system is tied to your authenticated account, so actions can always be traced to a person.',
  },
  {
    icon: FileUp,
    title: '2. File and recipient selection',
    desc: 'You pick a file from your device and choose the recipient from the list of registered users. A description can be attached to the transfer.',
  },
  {
    icon: Lock,
    title: '3. File encryption',
    desc: 'Before the file is stored, the server encrypts it with AES-256-CBC using a fresh random initialization vector. Only the encrypted copy is kept on disk, and the SHA-256 fingerprint of the original file is saved for later verification.',
  },
  {
    icon: Link2,
    title: '4. Blockchain transaction recording',
    desc: 'The transfer is written to a private proof-of-work blockchain as a new block. The block contains the file\u2019s hash, the sender, the recipient, and a reference to the previous block. File contents are never placed on the chain.',
  },
  {
    icon: Bell,
    title: '5. Recipient notification',
    desc: 'The file now appears in the recipient\u2019s received files list, marked as locked. The recipient is the only person who can take the next step.',
  },
  {
    icon: KeyRound,
    title: '6. Recipient-initiated decryption',
    desc: 'The recipient presses the Decrypt File button to start the process. Nothing is decrypted before this moment. Files remain encrypted and locked on the server until the intended recipient acts, even if they have already opened the page.',
  },
  {
    icon: FileCheck,
    title: '7. Integrity verification',
    desc: 'The server decrypts the file and computes its SHA-256 hash again. If it matches the hash stored at upload, the file is intact. If it does not match, the file is withheld and the failed attempt is recorded.',
  },
  {
    icon: Download,
    title: '8. File download',
    desc: 'Once verification succeeds, the decrypted file is sent to the recipient\u2019s browser as a download. The successful download is recorded in the download history and the audit log.',
  },
];

export function HowItWorksPage() {
  return (
    <>
      <section className="bg-slate-50 py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h1 className="text-4xl font-semibold text-slate-900">How it works</h1>
          <p className="mt-4 text-lg leading-relaxed text-slate-600">
            Every transfer follows the same eight stages. The file stays encrypted and locked until the
            intended recipient starts the decryption themselves.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <div className="relative space-y-6">
          {stages.map((s, i) => (
            <div key={s.title} className="relative flex gap-5">
              {i < stages.length - 1 && (
                <div className="absolute left-6 top-14 h-[calc(100%-1.5rem)] w-px bg-slate-200" />
              )}
              <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white">
                <s.icon className="h-5 w-5" />
              </div>
              <div className="flex-1 rounded-2xl border border-slate-200 p-5 transition hover:border-sky-200 hover:shadow-sm">
                <h2 className="font-semibold text-slate-900">{s.title}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 flex items-start gap-4 rounded-2xl border border-sky-200 bg-sky-50 p-6">
          <ShieldCheck className="h-6 w-6 shrink-0 text-sky-700" />
          <div>
            <h2 className="font-semibold text-slate-900">Locked until the recipient decides</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
              A transferred file never unlocks on its own. Opening the received files page does not decrypt
              anything. The recipient must explicitly press Decrypt File, the server confirms they are the
              intended recipient, and only then does verification and decryption begin.
            </p>
          </div>
        </div>

        <div className="mt-10 text-center">
          <Link to="/security" className="inline-flex items-center gap-2 text-sm font-semibold text-sky-700 transition hover:text-sky-800">
            See how each security mechanism works <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
