'use client';
import Link from 'next/link';
import { ArrowLeft, Eye, Loader2, LockKeyhole, Mail, UserRound } from 'lucide-react';
import { signIn } from 'next-auth/react';
import { FormEvent, useEffect, useState } from 'react';

export default function Login() {
  const [show, setShow] = useState(false);
  const [signup, setSignup] = useState(false);
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [providers, setProviders] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetch('/api/auth/providers').then(r => r.json()).then(data => setProviders(Object.fromEntries(Object.keys(data).map(key => [key, true])))).catch(() => setProviders({ credentials: true }));
  }, []);

  async function oauth(provider: 'google' | 'microsoft-entra-id') {
    if (!providers[provider]) { setError(`${provider === 'google' ? 'Google' : 'Microsoft'} OAuth credentials are not configured yet.`); return; }
    setError(''); setLoading(provider);
    await signIn(provider, { redirectTo: '/dashboard' });
    setLoading(null);
  }

  async function submit(event: FormEvent) {
    event.preventDefault(); setError(''); setLoading('email');
    try {
      if (signup) {
        const response = await fetch('/api/auth/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Account could not be created');
      }
      const result = await signIn('credentials', { email: form.email, password: form.password, redirect: false });
      if (result?.error) throw new Error(signup ? 'Account created, but sign-in failed.' : 'Email or password is incorrect.');
      window.location.href = '/dashboard';
    } catch (err) { setError(err instanceof Error ? err.message : 'Something went wrong.'); }
    finally { setLoading(null); }
  }

  return <main className="grid min-h-screen bg-white lg:grid-cols-2">
    <section className="relative hidden overflow-hidden bg-[url('https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=85')] bg-cover bg-center lg:block"><div className="absolute inset-0 bg-gradient-to-t from-ink/85 to-transparent"/><div className="absolute bottom-14 left-14 max-w-xl text-white"><p className="text-xs font-bold uppercase tracking-[.22em] text-lime">Velora collection · Udaipur</p><h2 className="mt-5 font-serif text-6xl">Your next story<br/>starts here.</h2></div></section>
    <section className="flex items-center justify-center p-6"><div className="w-full max-w-md"><Link href="/" className="mb-10 inline-flex items-center gap-2 text-sm font-bold text-sage"><ArrowLeft size={17}/> Back to Velora</Link><div className="mb-8"><h1 className="font-serif text-5xl">{signup ? 'Join Velora.' : 'Welcome back.'}</h1><p className="mt-3 text-sage">{signup ? 'Create your account and start saving rare stays.' : 'Continue to your trips and saved stays.'}</p></div>
      <div className="grid grid-cols-2 gap-3"><button onClick={()=>oauth('google')} disabled={!!loading} className="rounded-xl border border-ink/15 py-3 font-bold disabled:opacity-50">{loading==='google'?<Loader2 className="mx-auto animate-spin" size={20}/>:<>G&nbsp; Google</>}</button><button onClick={()=>oauth('microsoft-entra-id')} disabled={!!loading} className="rounded-xl border border-ink/15 py-3 font-bold disabled:opacity-50">{loading==='microsoft-entra-id'?<Loader2 className="mx-auto animate-spin" size={20}/>:<>▦&nbsp; Microsoft</>}</button></div>
      <div className="my-6 flex items-center gap-4 text-xs text-sage"><span className="h-px flex-1 bg-ink/10"/>OR CONTINUE WITH EMAIL<span className="h-px flex-1 bg-ink/10"/></div>
      <form className="space-y-4" onSubmit={submit}>{signup&&<label className="block text-sm font-bold">Full name<div className="mt-2 flex items-center rounded-xl border border-ink/15 px-4"><UserRound size={18} className="text-sage"/><input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required minLength={2} className="w-full bg-transparent p-4 outline-none" placeholder="Your name"/></div></label>}<label className="block text-sm font-bold">Email address<div className="mt-2 flex items-center rounded-xl border border-ink/15 px-4"><Mail size={18} className="text-sage"/><input value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required className="w-full bg-transparent p-4 outline-none" placeholder="you@example.com" type="email"/></div></label><label className="block text-sm font-bold">Password<div className="mt-2 flex items-center rounded-xl border border-ink/15 px-4"><LockKeyhole size={18} className="text-sage"/><input value={form.password} onChange={e=>setForm({...form,password:e.target.value})} required minLength={8} className="w-full bg-transparent p-4 outline-none" placeholder="••••••••" type={show?'text':'password'}/><button type="button" aria-label="Show password" onClick={()=>setShow(!show)}><Eye size={18}/></button></div></label>{error&&<p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-700">{error}</p>}<button disabled={!!loading} className="flex w-full items-center justify-center rounded-xl bg-ink py-4 font-extrabold text-white hover:bg-sage disabled:opacity-60">{loading==='email'?<Loader2 className="animate-spin" size={20}/>:signup?'Create account':'Sign in securely'}</button></form>
      <p className="mt-7 text-center text-sm text-sage">{signup?'Already a member? ':'New to Velora? '}<button onClick={()=>{setSignup(!signup);setError('')}} className="font-extrabold text-ink underline">{signup?'Sign in':'Create an account'}</button></p>
    </div></section>
  </main>;
}
