import { Link } from 'react-router-dom';
import { Lock, FileCheck, Link2, UserCheck, ShieldCheck, ArrowRight } from 'lucide-react';

const mechanisms = [
  {
    icon: Lock,
    title: 'AES-256-CBC encryption',
    desc: 'When you upload a file, it is encrypted with AES-256-CBC, a widely used and well-studied encryption standard. The server generates a fresh random initialization vector for every file, so encrypting the same file twice never produces the same output.',
    extra: 'The original file is discarded immediately after encryption. Only the encrypted copy is written to storage, and it is never stored in a readable form. Decryption happens in memory on the server only when the intended recipient requests it.',
  },
  {
    icon: FileCheck,
    title: 'SHA-256 integrity verification',
    desc: 'At upload, the system computes a SHA-256 fingerprint of your file. SHA-256 produces a unique fixed-length value for a given input, and even a one-character change to the file produces a completely different fingerprint.',
    extra: 'When the recipient starts decryption, the server recomputes the fingerprint of the decrypted file and compares it with the original. If they match, the file is exactly what was uploaded. If they do not match, the file has been modified or corrupted, the download is refused with an error, and the failed attempt is written to the audit log.',
  },
  {
    icon: Link2,
    title: 'Private blockchain',
    desc: 'Every file transfer is recorded as a transaction in a private proof-of-work blockchain. Each new block contains the file\u2019s hash, the sender and recipient, a timestamp, and the hash of the previous block, forming a chain.',
    extra: 'Because each block references the one before it, altering an old record would change its hash and break every block after it, which the system can detect by re-validating the chain. The chain stores hashes and transfer metadata only. No plaintext file contents, encryption keys, or personal file data are ever placed on it.',
  },
  {
    icon: UserCheck,
    title: 'Recipient-only access',
    desc: 'Decryption and download are tied to the recipient\u2019s identity, checked on the server for every request. The sender cannot download the file after sending it, another user cannot request it, and an administrator cannot bypass the rule.',
    extra: 'Administrators can see file records, transfer metadata, blockchain transactions, and audit logs, but the download and decryption endpoints verify that the requester is the intended recipient before any file contents are released. Hiding buttons in the interface is not enough; the rule is enforced where the file is stored.',
  },
];

export function SecurityPage() {
  return (
    <>
      <section className="bg-slate-50 py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h1 className="text-4xl font-semibold text-slate-900">Security</h1>
          <p className="mt-4 text-lg leading-relaxed text-slate-600">
            Four mechanisms protect every file transfer. Here is what each one does and, just as
            importantly, what it does not claim to do.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-3xl space-y-6 px-4 py-16 sm:px-6">
        {mechanisms.map((m) => (
          <div key={m.title} className="rounded-2xl border border-slate-200 p-6 transition hover:shadow-sm sm:p-8">
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-white">
                <m.icon className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-semibold text-slate-900">{m.title}</h2>
            </div>
            <p className="mt-4 leading-relaxed text-slate-600">{m.desc}</p>
            <p className="mt-3 leading-relaxed text-slate-600">{m.extra}</p>
          </div>
        ))}

        <div className="flex items-start gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-6">
          <ShieldCheck className="h-6 w-6 shrink-0 text-amber-700" />
          <div>
            <h2 className="font-semibold text-slate-900">A realistic view</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
              These measures make unauthorized access, tampering, and silent modification difficult and
              detectable. No system is completely unhackable, and SecureTransfer does not claim to be. The
              goal is to give you strong technical controls and an honest, verifiable record of what
              happened to your files.
            </p>
          </div>
        </div>

        <div className="text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Access the Platform <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
