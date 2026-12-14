'use client';
import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ShieldCheck } from 'lucide-react';

export default function RegisterMember() {
  const [memberNumber, setMemberNumber] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setMessage('');
    try {
      const response = await fetch('/api/portal/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ memberNumber, email }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      setMessage(data.message);
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Please try again later.'); }
    finally { setBusy(false); }
  }
  return <div className="min-h-screen bg-[#f4f7fb] px-5 pb-24 pt-36"><div className="mx-auto max-w-lg rounded-3xl border border-slate-200 bg-white p-8 shadow-xl sm:p-11">
    <span className="text-xs font-bold uppercase tracking-[.2em] text-blue-700">YPA Client Portal</span>
    <h1 className="mt-3 text-3xl font-bold text-[#122d55]">Register for online access</h1>
    <p className="mt-3 text-sm leading-6 text-slate-600">Already a YPA member? Enter your member number and the email address registered on your membership record. We will send an activation link to that address after verifying the match.</p>
    <form onSubmit={submit} className="mt-8 space-y-5"><label className="block text-sm font-semibold text-slate-700">Member number<input required autoComplete="off" maxLength={80} value={memberNumber} onChange={e => setMemberNumber(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 outline-none focus:border-blue-600" /></label><label className="block text-sm font-semibold text-slate-700">Registered email<input required type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 outline-none focus:border-blue-600" /></label>{message && <p role="status" className="rounded-xl bg-blue-50 p-4 text-sm text-blue-900">{message}</p>}<button disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1459bf] p-4 font-semibold text-white disabled:opacity-50">{busy ? 'Checking details…' : 'Send activation link'}<ArrowRight size={18} /></button></form>
    <p className="mt-6 flex gap-2 text-sm text-slate-600"><ShieldCheck size={20} className="shrink-0 text-blue-700" />Your balance is never shown during registration. The link goes only to your email registered with YPA.</p>
    <div className="mt-8 border-t border-slate-100 pt-5 text-sm text-slate-600">Already registered? <Link href="/client-portal/login" className="font-semibold text-blue-700 hover:underline">Sign in</Link><br />Not yet a YPA member, or need to update your email? <Link href="/contact" className="font-semibold text-blue-700 hover:underline">Contact YPA</Link>.</div>
  </div></div>;
}
