import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import clsx from 'clsx';

const TYPE_COLORS = {
  'full-time':  'bg-accent-green/10 text-accent-green border-accent-green/20',
  'part-time':  'bg-accent-amber/10 text-accent-amber border-accent-amber/20',
  'contract':   'bg-accent-violet/10 text-accent-violet border-accent-violet/20',
  'remote':     'bg-brand-500/10 text-brand-400 border-brand-500/20',
  'internship': 'bg-pink-400/10 text-pink-400 border-pink-400/20',
};

export default function JobCard({ job, compact = false }) {
  const typeClass = TYPE_COLORS[job.type?.toLowerCase()] || TYPE_COLORS['full-time'];

  return (
    <Link href={`/?job=${job._id}`} className="block group">
      <article className="card p-5 hover:border-brand-500/40 hover:bg-surface-hover transition-all duration-200 cursor-pointer relative overflow-hidden">
        {/* Subtle top gradient on hover */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-500/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

        <div className="flex items-start justify-between gap-3">
          {/* Company logo placeholder */}
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-surface-border to-surface flex items-center justify-center text-brand-400 font-display font-bold text-lg shrink-0 border border-surface-border">
            {job.company?.[0]?.toUpperCase() || '?'}
          </div>

          {/* Type badge */}
          <span className={clsx('badge border', typeClass)}>
            {job.type || 'Full-time'}
          </span>
        </div>

        <div className="mt-3">
          <h3 className="font-display font-semibold text-white group-hover:text-brand-400 transition-colors line-clamp-1">
            {job.title}
          </h3>
          <p className="text-sm text-slate-400 mt-0.5">{job.company}</p>
        </div>

        {!compact && (
          <p className="text-sm text-slate-500 mt-2 line-clamp-2 leading-relaxed">
            {job.description}
          </p>
        )}

        {/* Skills */}
        {job.skills?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {job.skills.slice(0, 4).map((s) => (
              <span key={s} className="tag">{s}</span>
            ))}
            {job.skills.length > 4 && (
              <span className="tag">+{job.skills.length - 4}</span>
            )}
          </div>
        )}

        <div className="flex items-center justify-between mt-4 pt-3 border-t border-surface-border">
          {job.salary && (
            <span className="text-xs font-mono text-accent-green">{job.salary}</span>
          )}
          {job.location && (
            <span className="text-xs text-slate-500 flex items-center gap-1">
              <PinIcon /> {job.location}
            </span>
          )}
          <span className="text-xs text-slate-600 ml-auto">
            {job.createdAt
              ? formatDistanceToNow(new Date(job.createdAt), { addSuffix: true })
              : 'Recently'}
          </span>
        </div>
      </article>
    </Link>
  );
}

function PinIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
      <circle cx="12" cy="10" r="3"/>
    </svg>
  );
}
