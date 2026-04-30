import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import clsx from 'clsx';
import { useAuth } from '../../hooks/useAuth';
import useStore from '../../store/useStore';

export default function Navbar() {
  const router = useRouter();
  const { user, isLoggedIn, signOut } = useAuth();
  const notifications = useStore((s) => s.notifications);
  const unread = notifications.length;
  const [menuOpen, setMenuOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-surface-border bg-surface/80 backdrop-blur-xl">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <span className="w-7 h-7 rounded-lg bg-brand-500 flex items-center justify-center text-white font-display font-bold text-sm shadow-lg shadow-brand-500/30 group-hover:shadow-brand-500/60 transition-all">
            S
          </span>
          <span className="font-display font-bold text-white text-xl tracking-tight">
            Sync<span className="text-brand-400">up</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-1">
          {[
            { href: '/',          label: 'Jobs' },
            ...(isLoggedIn ? [{ href: '/dashboard', label: 'Dashboard' }] : []),
          ].map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={clsx(
                'px-4 py-2 rounded-lg text-sm font-medium transition-all',
                router.pathname === href
                  ? 'bg-surface-hover text-white'
                  : 'text-slate-400 hover:text-white hover:bg-surface-hover'
              )}
            >
              {label}
            </Link>
          ))}
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          {isLoggedIn ? (
            <>
              {/* Bell */}
              <div className="relative">
                <button
                  onClick={() => setBellOpen(!bellOpen)}
                  className="relative w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-surface-hover transition-all"
                >
                  <BellIcon />
                  {unread > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-brand-500 ring-2 ring-surface" />
                  )}
                </button>

                {bellOpen && (
                  <div className="absolute right-0 top-12 w-80 card shadow-2xl shadow-black/40 overflow-hidden z-50">
                    <div className="px-4 py-3 border-b border-surface-border flex items-center justify-between">
                      <span className="text-sm font-semibold text-white">Notifications</span>
                      <span className="badge bg-brand-500/10 text-brand-400">{unread}</span>
                    </div>
                    <div className="max-h-72 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <p className="text-center text-slate-500 text-sm py-8">No notifications yet</p>
                      ) : (
                        notifications.map((n) => (
                          <div key={n.id} className="px-4 py-3 border-b border-surface-border hover:bg-surface-hover transition-colors">
                            <p className="text-sm text-slate-300">{n.message}</p>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {new Date(n.time).toLocaleTimeString()}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Avatar */}
              <div className="relative">
                <button
                  onClick={() => setMenuOpen(!menuOpen)}
                  className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg hover:bg-surface-hover transition-all"
                >
                  <span className="w-7 h-7 rounded-full bg-gradient-to-br from-brand-500 to-accent-violet flex items-center justify-center text-white text-xs font-bold">
                    {user?.name?.[0]?.toUpperCase() || 'U'}
                  </span>
                  <span className="hidden sm:block text-sm text-slate-300 max-w-24 truncate">
                    {user?.name}
                  </span>
                  <ChevronIcon />
                </button>

                {menuOpen && (
                  <div className="absolute right-0 top-12 w-44 card shadow-2xl shadow-black/40 py-1 z-50">
                    <Link
                      href="/dashboard"
                      className="flex items-center gap-2 px-3 py-2 text-sm text-slate-300 hover:bg-surface-hover hover:text-white transition-colors"
                      onClick={() => setMenuOpen(false)}
                    >
                      Dashboard
                    </Link>
                    <hr className="my-1 border-surface-border" />
                    <button
                      onClick={() => { setMenuOpen(false); signOut(); }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                    >
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link href="/login" className="btn-ghost text-sm px-4 py-2">
                Log in
              </Link>
              <Link href="/login?tab=register" className="btn-primary text-sm px-4 py-2">
                Sign up
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}

function BellIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-slate-500">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}
