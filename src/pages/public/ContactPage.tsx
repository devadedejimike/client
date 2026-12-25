import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail, MessageSquare, User, Send, ShieldCheck } from 'lucide-react';
import { contactApi } from '../../lib/endpoints';
import { extractError } from '../../lib/api';
import { useToast } from '../../context/ToastContext';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';

const schema = z.object({
  name: z.string().min(2, 'Please enter your name').max(80),
  email: z.string().email('Enter a valid email address'),
  message: z.string().min(10, 'Message must be at least 10 characters').max(2000, 'Message is too long'),
});

type FormData = z.infer<typeof schema>;

export function ContactPage() {
  const { notify } = useToast();
  const [sent, setSent] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    try {
      await contactApi.submit(data);
      setSent(true);
      reset();
    } catch (err) {
      notify(extractError(err), 'error');
    }
  };

  return (
    <>
      <section className="bg-slate-50 py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h1 className="text-4xl font-semibold text-slate-900">Contact</h1>
          <p className="mt-4 text-lg leading-relaxed text-slate-600">
            Have a question about SecureTransfer? Send us a message and we will get back to you.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        {sent && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 animate-fade-in">
            <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-600" />
            <p className="text-sm text-emerald-800">
              Your message has been sent. We will get back to you soon.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 rounded-2xl border border-slate-200 p-6 sm:p-8">
          <Input
            label="Name"
            placeholder="Your name"
            icon={<User className="h-4 w-4" />}
            error={errors.name?.message}
            {...register('name')}
          />
          <Input
            label="Email"
            type="email"
            placeholder="you@example.com"
            icon={<Mail className="h-4 w-4" />}
            error={errors.email?.message}
            {...register('email')}
          />
          <div>
            <label className="label-base" htmlFor="message">Message</label>
            <div className="relative">
              <MessageSquare className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
              <textarea
                id="message"
                rows={5}
                placeholder="How can we help?"
                className="input-base pl-9"
                {...register('message')}
              />
            </div>
            {errors.message && <p className="mt-1.5 text-xs text-rose-600">{errors.message.message}</p>}
          </div>
          <Button type="submit" loading={isSubmitting} icon={isSubmitting ? undefined : Send}>
            Send message
          </Button>
        </form>
      </section>
    </>
  );
}
