import { Link } from 'react-router-dom';
import { ShieldCheck, Lock, FileCheck, Link2, ArrowRight } from 'lucide-react';

export function AboutPage() {
  return (
    <>
      <section className="bg-slate-50 py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h1 className="text-4xl font-semibold text-slate-900">About SecureTransfer</h1>
          <p className="mt-4 text-lg leading-relaxed text-slate-600">
            A file transfer platform built around one idea: the file you send should only be readable by the
            person you sent it to, and you should be able to verify what happened to it.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-3xl space-y-10 px-4 py-16 sm:px-6">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900">What it is</h2>
          <p className="mt-3 leading-relaxed text-slate-600">
            SecureTransfer is a web application for sending files between people safely. You upload a file,
            choose a recipient, and the system handles the rest: encrypting the file, storing it, recording
            the transfer, and making it available to exactly one person. The recipient decrypts the file when
            they are ready and downloads it after a verification check passes.
          </p>
        </div>

        <div>
          <h2 className="text-2xl font-semibold text-slate-900">Why secure file transfers matter</h2>
          <p className="mt-3 leading-relaxed text-slate-600">
            Ordinary file sharing leaves the file exposed at every step. It sits in a sent folder, an inbox,
            or a shared drive, usually readable by anyone who can reach those places. If something goes
            wrong, there is often no way to know. For contracts, personal documents, reports, or anything
            else that should stay private, that is a real risk.
          </p>
          <p className="mt-3 leading-relaxed text-slate-600">
            A secure transfer system reduces that risk. The file is unreadable while it is stored, only one
            person can open it, and there is a record showing when it moved and who touched it.
          </p>
        </div>

        <div>
          <h2 className="text-2xl font-semibold text-slate-900">How we approach file security</h2>
          <p className="mt-3 leading-relaxed text-slate-600">
            Our approach rests on three pillars, applied to every transfer.
          </p>
          <div className="mt-6 space-y-4">
            <div className="flex gap-4 rounded-2xl border border-slate-200 p-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
                <Lock className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">Encryption first</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">
                  Files are encrypted with AES-256 before they touch the server's storage. The stored copy is
                  never a readable version of your file, and it stays that way until the recipient decrypts it.
                </p>
              </div>
            </div>
            <div className="flex gap-4 rounded-2xl border border-slate-200 p-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                <FileCheck className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">Verification before delivery</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">
                  The system computes a SHA-256 fingerprint of every file at upload. Before a download is
                  allowed, the fingerprint is recomputed and compared. A mismatch means the file changed, and
                  the download is refused.
                </p>
              </div>
            </div>
            <div className="flex gap-4 rounded-2xl border border-slate-200 p-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                <Link2 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">A record you can check</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">
                  Each transfer is written to a private proof-of-work blockchain. The blocks reference each
                  other, so changing an old record would be detectable. The ledger holds hashes and transfer
                  metadata, never file contents.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-slate-900 p-8 text-white">
          <div className="flex items-start gap-4">
            <ShieldCheck className="h-8 w-8 shrink-0 text-sky-300" />
            <div>
              <h2 className="text-xl font-semibold">An honest note on security</h2>
              <p className="mt-2 leading-relaxed text-white/70">
                No system can promise perfect security. SecureTransfer is designed to make interception,
                tampering, and unauthorized access difficult and detectable, not impossible in every
                circumstance. Strong passwords and sensible handling on your side remain important.
              </p>
              <Link to="/security" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-sky-300 transition hover:text-sky-200">
                Read the security details <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
