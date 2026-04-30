import { useState, useEffect } from 'react';
import Head from 'next/head';
import { formatDistanceToNow } from 'date-fns';
import clsx from 'clsx';
import Sidebar from '../../components/layout/Sidebar';
import Loader from '../../components/shared/Loader';
import { useAuth } from '../../hooks/useAuth';
import { applicationsAPI } from '../../lib/api';

const STATUS_STYLES = {
  pending:   'bg-amber-500/10 text-amber-400 border-amber-500/20',
  reviewed:  'bg-blue-500/10 text-blue-400 border-blue-500/20',
  accepted:  'bg-accent-green/10 text-accent-green border-accent-green/20',
  rejected:  'bg-red-500/10 text-red-400 border-red-500/20',
};

export default function Dashboard() {
  const { user } = useAuth({ requireAuth: true });
  const [apps, setApps]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    applicationsAPI.myApps()
      .then((res) => setApps(res.data.applications || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const stats = {
    total:    apps.length,
    pending:  apps.filter((a) => a.status === 'pending').length,
    accepted: apps.filter((a) => a.status === 'accepted').length,
    avgScore: apps.length
      ? Math.round(apps.reduce((s, a) => s + (a.matchScore || 0), 0) / apps.length)
      : 0,
  };

  return (
    <>
      <Head><title>Dashboard — Syncup</title></Head>

      <div className="flex min-h-[calc(100vh-4rem)]">
        <Sidebar />

        <div className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="font-display font-bold text-2xl text-white">
              Welcome back, {user?.name?.split(' ')[0]} 👋
            </h1>
            <p className="text-slate-500 mt-1 text-sm">Here's your application activity</p>
          </div>

          {/* Stat cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              { label: 'Total applied', value: stats.total,    color: 'brand' },
              { label: 'Pending',       value: stats.pending,  color: 'amber' },
              { label: 'Accepted',      value: stats.accepted, color: 'green' },
              { label: 'Avg AI score',  value: `${stats.avgScore}%`, color: 'violet' },
            ].map(({ label, value, color }) => (
              <StatCard key={label} label={label} value={value} color={color} />
            ))}
          </div>

          {/* Applications list */}
          <div className={clsx('grid gap-6', selected ? 'lg:grid-cols-[1fr_360px]' : 'grid-cols-1')}>
            <div>
              <h2 className="font-display font-semibold text-white mb-4">Your Applications</h2>

              {loading ? (
                <Loader text="Loading applications…" />
              ) : apps.length === 0 ? (
                <div className="card p-12 text-center">
                  <p className="text-2xl mb-2">📄</p>
                  <p className="text-slate-400">No applications yet.</p>
                  <a href="/" className="text-brand-400 text-sm mt-2 hover:underline inline-block">Browse jobs →</a>
                </div>
              ) : (
                <div className="space-y-3 animate-fade-in">
                  {apps.map((app) => (
                    <ApplicationRow
                      key={app._id}
                      app={app}
                      isSelected={selected?._id === app._id}
                      onClick={() => setSelected(selected?._id === app._id ? null : app)}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Detail panel */}
            {selected && <ApplicationDetail app={selected} onClose={() => setSelected(null)} />}
          </div>
        </div>
      </div>
    </>
  );
}

function StatCard({ label, value, color }) {
  const colors = {
    brand:  'from-brand-500/20 to-transparent border-brand-500/20 text-brand-400',
    amber:  'from-amber-500/20 to-transparent border-amber-500/20 text-amber-400',
    green:  'from-accent-green/20 to-transparent border-accent-green/20 text-accent-green',
    violet: 'from-accent-violet/20 to-transparent border-accent-violet/20 text-accent-violet',
  };

  return (
    <div className={`card p-4 bg-gradient-to-br ${colors[color]} relative overflow-hidden`}>
      <p className="text-xs text-slate-500 mb-1.5">{label}</p>
      <p className={`font-display font-bold text-2xl ${colors[color].split(' ').pop()}`}>{value}</p>
    </div>
  );
}

function ApplicationRow({ app, isSelected, onClick }) {
  const statusClass = STATUS_STYLES[app.status] || STATUS_STYLES.pending;

  return (
    <button
      onClick={onClick}
      className={clsx(
        'w-full card p-4 text-left hover:border-brand-500/40 transition-all cursor-pointer',
        isSelected && 'border-brand-500/50 bg-surface-hover'
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-surface-border to-surface border border-surface-border flex items-center justify-center text-brand-400 font-display font-bold shrink-0">
            {app.job?.company?.[0]?.toUpperCase() || '?'}
          </div>
          <div className="min-w-0">
            <p className="font-medium text-white text-sm truncate">{app.job?.title || 'Unknown role'}</p>
            <p className="text-xs text-slate-500">{app.job?.company}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {app.matchScore != null && (
            <ScorePill score={app.matchScore} />
          )}
          <span className={clsx('badge border capitalize', statusClass)}>{app.status}</span>
        </div>
      </div>

      <p className="text-xs text-slate-600 mt-2 text-right">
        {formatDistanceToNow(new Date(app.createdAt), { addSuffix: true })}
      </p>
    </button>
  );
}

function ScorePill({ score }) {
  const color = score >= 80 ? 'text-accent-green' : score >= 60 ? 'text-amber-400' : 'text-red-400';
  return (
    <span className={`text-xs font-mono font-medium ${color}`}>
      {score}%
    </span>
  );
}

function ApplicationDetail({ app, onClose }) {
  const score = app.matchScore;
  const radius = 36;
  const circ   = 2 * Math.PI * radius;
  const dash   = score != null ? (score / 100) * circ : 0;

  return (
    <aside className="animate-slide-up">
      <div className="card p-5 sticky top-24">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-display font-semibold text-white">Application detail</h3>
          <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors text-sm">✕</button>
        </div>

        <div className="text-center py-4 mb-4">
          {score != null ? (
            <>
              <div className="relative inline-flex items-center justify-center mb-2">
                <svg width="96" height="96" viewBox="0 0 96 96">
                  <circle cx="48" cy="48" r={radius} fill="none" stroke="#1e2535" strokeWidth="6" />
                  <circle
                    cx="48" cy="48" r={radius} fill="none"
                    stroke={score >= 80 ? '#34d399' : score >= 60 ? '#fbbf24' : '#f87171'}
                    strokeWidth="6" strokeLinecap="round"
                    strokeDasharray={`${dash} ${circ}`}
                    transform="rotate(-90 48 48)"
                    style={{ transition: 'stroke-dasharray 0.6s ease' }}
                  />
                </svg>
                <span className="absolute font-display font-bold text-xl text-white">{score}%</span>
              </div>
              <p className="text-xs text-slate-500">AI match score</p>
            </>
          ) : (
            <p className="text-sm text-slate-500">AI scoring in progress…</p>
          )}
        </div>

        <div className="space-y-3 text-sm">
          <Row label="Role"    value={app.job?.title} />
          <Row label="Company" value={app.job?.company} />
          <Row label="Status"  value={<span className={clsx('badge border capitalize', STATUS_STYLES[app.status] || STATUS_STYLES.pending)}>{app.status}</span>} />
          <Row label="Applied" value={formatDistanceToNow(new Date(app.createdAt), { addSuffix: true })} />
        </div>

        {app.coverLetter && (
          <div className="mt-4 pt-4 border-t border-surface-border">
            <p className="text-xs font-mono text-slate-500 uppercase tracking-widest mb-2">Cover letter</p>
            <p className="text-xs text-slate-400 leading-relaxed line-clamp-6">{app.coverLetter}</p>
          </div>
        )}

        {app.aiAnalysis && (
          <div className="mt-4 pt-4 border-t border-surface-border">
            <p className="text-xs font-mono text-slate-500 uppercase tracking-widest mb-2">AI feedback</p>
            <p className="text-xs text-slate-400 leading-relaxed">{app.aiAnalysis}</p>
          </div>
        )}
      </div>
    </aside>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-slate-500">{label}</span>
      <span className="text-slate-300 font-medium truncate">{value ?? '—'}</span>
    </div>
  );
}
