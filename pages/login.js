import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Link from 'next/link';
import toast from 'react-hot-toast';
import Button from '../components/shared/Button';
import { useAuth } from '../hooks/useAuth';

Login.noLayout = true; // skip Navbar + Footer

export default function Login() {
  const router = useRouter();
  const { login, register, isLoggedIn } = useAuth();

  const [tab, setTab]       = useState('login'); // 'login' | 'register'
  const [loading, setLoading] = useState(false);
  const [form, setForm]       = useState({ name: '', email: '', password: '', role: 'applicant' });

  // Switch tab via query param
  useEffect(() => {
    if (router.query.tab === 'register') setTab('register');
  }, [router.query.tab]);

  // Already logged in → redirect
  useEffect(() => {
    if (isLoggedIn) router.replace('/');
  }, [isLoggedIn]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (tab === 'login') {
        await login(form.email, form.password);
        toast.success('Welcome back!');
      } else {
        if (!form.name.trim()) { toast.error('Name is required'); return; }
        await register(form.name, form.email, form.password, form.role);
        toast.success('Account created!');
      }
      router.replace('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Head><title>{tab === 'login' ? 'Log in' : 'Sign up'} — Syncup</title></Head>

      <div className="min-h-screen bg-surface flex items-stretch">
        {/* Left panel — brand */}
        <div className="hidden lg:flex flex-col justify-between w-[45%] bg-surface-card border-r border-surface-border p-12 relative overflow-hidden">
          {/* Background grid */}
          <div className="absolute inset-0 bg-grid-pattern opacity-30 pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-br from-brand-500/10 via-transparent to-accent-violet/10 pointer-events-none" />

          <div className="relative">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center text-white font-display font-bold shadow-lg shadow-brand-500/40">
                S
              </span>
              <span className="font-display font-bold text-white text-2xl">
                Sync<span className="text-brand-400">up</span>
              </span>
            </Link>
          </div>

          <div className="relative space-y-6">
            <h2 className="font-display font-bold text-4xl text-white leading-tight">
              Land your dream role<br />
              <span className="gradient-text">faster with AI</span>
            </h2>
            <p className="text-slate-400 leading-relaxed max-w-sm">
              Our AI reads your resume and scores every job against your profile — so you apply smarter, not harder.
            </p>

            {/* Social proof */}
            <div className="flex items-center gap-4 pt-2">
              <div className="flex -space-x-2">
                {['#0ea5e9','#a78bfa','#34d399','#fbbf24'].map((c, i) => (
                  <div key={i} className="w-8 h-8 rounded-full border-2 border-surface-card flex items-center justify-center text-white text-xs font-bold" style={{ background: c }}>
                    {String.fromCharCode(65 + i)}
                  </div>
                ))}
              </div>
              <p className="text-sm text-slate-400">
                Join <span className="text-white font-medium">2,400+</span> job seekers
              </p>
            </div>
          </div>

          <div className="relative">
            <p className="text-xs text-slate-600 font-mono">© {new Date().getFullYear()} Syncup</p>
          </div>
        </div>

        {/* Right panel — form */}
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="w-full max-w-sm animate-fade-in">
            {/* Mobile logo */}
            <Link href="/" className="flex items-center gap-2 mb-8 lg:hidden">
              <span className="w-7 h-7 rounded-lg bg-brand-500 flex items-center justify-center text-white font-display font-bold text-sm">S</span>
              <span className="font-display font-bold text-white text-xl">Sync<span className="text-brand-400">up</span></span>
            </Link>

            {/* Tab switcher */}
            <div className="flex bg-surface-card border border-surface-border rounded-xl p-1 mb-8">
              {['login', 'register'].map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium capitalize transition-all ${
                    tab === t
                      ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/30'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {t === 'login' ? 'Log in' : 'Sign up'}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {tab === 'register' && (
                <>
                  <Field label="Full name" type="text" placeholder="Alex Johnson" value={form.name} onChange={set('name')} required />

                  {/* Role selector */}
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1.5">I am a</label>
                    <div className="grid grid-cols-2 gap-2">
                      {['applicant', 'employer'].map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => setForm((f) => ({ ...f, role: r }))}
                          className={`py-2.5 rounded-lg text-sm font-medium capitalize border transition-all ${
                            form.role === r
                              ? 'bg-brand-500/10 border-brand-500/50 text-brand-400'
                              : 'bg-surface border-surface-border text-slate-400 hover:border-slate-500'
                          }`}
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              <Field label="Email address" type="email" placeholder="you@example.com" value={form.email} onChange={set('email')} required />
              <Field label="Password" type="password" placeholder={tab === 'register' ? 'Min. 8 characters' : '••••••••'} value={form.password} onChange={set('password')} required minLength={8} />

              <Button type="submit" className="w-full mt-2" size="lg" loading={loading}>
                {tab === 'login' ? 'Log in' : 'Create account'}
              </Button>
            </form>

            <p className="text-center text-sm text-slate-500 mt-6">
              {tab === 'login' ? "Don't have an account? " : 'Already have an account? '}
              <button
                onClick={() => setTab(tab === 'login' ? 'register' : 'login')}
                className="text-brand-400 hover:underline font-medium"
              >
                {tab === 'login' ? 'Sign up' : 'Log in'}
              </button>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

function Field({ label, ...props }) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-400 mb-1.5">{label}</label>
      <input className="input" {...props} />
    </div>
  );
}
