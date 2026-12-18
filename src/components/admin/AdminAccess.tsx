import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
// @ts-ignore The shared Supabase client is a JavaScript module used by existing services.
import { supabase } from '../../lib/supabase';
import { BackOffice } from './BackOffice';

type AccessState = 'loading' | 'signed-out' | 'authorized' | 'denied';

export function AdminAccess() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [access, setAccess] = useState<AccessState>('loading');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  async function checkStaff(userId: string) {
    const { data, error: profileError } = await supabase
      .from('profiles')
      .select('role, is_active')
      .eq('id', userId)
      .single();
    if (profileError || !data?.is_active || !['admin', 'super_admin'].includes(data.role)) {
      await supabase.auth.signOut();
      setAccess('denied');
      setError('Ce compte n’a pas accès au backoffice ou est désactivé.');
      return;
    }
    setError('');
    setAccess('authorized');
  }

  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(async ({ data }: { data: { session: { user: { id: string } } | null } }) => {
      if (!mounted) return;
      if (data.session?.user) await checkStaff(data.session.user.id);
      else setAccess('signed-out');
    }).catch(() => {
      if (mounted) {
        setAccess('signed-out');
        setError('Impossible de vérifier la session. Réessaie.');
      }
    });
    const { data: listener } = supabase.auth.onAuthStateChange((event: string, session: { user?: { id: string } } | null) => {
      if (!mounted || event !== 'SIGNED_OUT' || session) return;
      setAccess(current => current === 'authorized' ? 'signed-out' : current);
    });
    return () => { mounted = false; listener.subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    if (access === 'authorized' && pathname === '/connexion') {
      navigate('/admin', { replace: true });
    } else if ((access === 'signed-out' || access === 'denied') && pathname === '/admin') {
      navigate('/connexion', { replace: true });
    }
  }, [access, navigate, pathname]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError('');
    const { data, error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setPending(false);
    if (signInError || !data.user) {
      setAccess('signed-out');
      setError('Connexion impossible. Vérifie tes identifiants.');
      return;
    }
    await checkStaff(data.user.id);
    setPassword('');
  }

  async function signOut() {
    await supabase.auth.signOut();
    setAccess('signed-out');
    setPassword('');
  }

  if (access === 'loading' || (pathname === '/admin' && access !== 'authorized') || (pathname === '/connexion' && access === 'authorized')) {
    return <main className="px-6 py-16" aria-live="polite">Vérification de la session…</main>;
  }
  if (access === 'authorized') return <BackOffice onSignOut={signOut} />;

  return <main className="mx-auto min-h-[70vh] max-w-xl px-6 py-16 md:py-24" aria-labelledby="admin-login-title">
    <div className="border-t-4 border-secondary bg-contact-surface px-6 py-8 text-white md:px-10 md:py-10">
      <p className="text-sm font-semibold uppercase tracking-widest text-secondary">SAP Studio / Accès privé</p>
      <h1 id="admin-login-title" className="mt-3 font-display text-6xl leading-none md:text-7xl">Connexion</h1>
      <p className="mt-3 text-sm leading-relaxed">Connecte-toi avec un compte administrateur actif.</p>
    </div>
    <form className="mt-6 grid gap-5 border border-line bg-sand-light p-6 md:p-8" onSubmit={signIn}>
      <label className="text-sm font-semibold">Adresse e-mail<input className="contact-field" type="email" autoComplete="username" value={email} onChange={event => setEmail(event.target.value)} required /></label>
      <label className="text-sm font-semibold">Mot de passe<input className="contact-field" type="password" autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} required /></label>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button className="site-link justify-center border border-primary px-6 py-3 disabled:opacity-50" type="submit" disabled={pending}>{pending ? 'Connexion…' : 'Se connecter'}</button>
    </form>
  </main>;
}
