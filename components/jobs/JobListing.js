import { useState, useEffect, useCallback } from 'react';
import JobCard from './JobCard';
import Loader from '../shared/Loader';
import { jobsAPI } from '../../lib/api';
import useStore from '../../store/useStore';

const JOB_TYPES = ['All', 'Full-time', 'Part-time', 'Contract', 'Remote', 'Internship'];

export default function JobListing({ onSelect }) {
  const { setJobs } = useStore();
  const [jobs, setLocalJobs] = useState([]);
  const [total, setTotal]    = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');
  const [type, setType]       = useState('All');
  const [page, setPage]       = useState(1);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (search) params.search = search;
      if (type !== 'All') params.type = type.toLowerCase();

      const res = await jobsAPI.list(params);
      setLocalJobs(res.data.jobs || []);
      setTotal(res.data.total || 0);
      setJobs(res.data.jobs || [], res.data.total || 0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [search, type, page]);

  useEffect(() => {
    const timer = setTimeout(fetchJobs, 300);
    return () => clearTimeout(timer);
  }, [fetchJobs]);

  return (
    <div className="flex flex-col gap-4">
      {/* Search + filters */}
      <div className="card p-3 space-y-3">
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
          <input
            type="text"
            className="input pl-9"
            placeholder="Search jobs, companies, skills…"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {JOB_TYPES.map((t) => (
            <button
              key={t}
              onClick={() => { setType(t); setPage(1); }}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                type === t
                  ? 'bg-brand-500 text-white'
                  : 'bg-surface border border-surface-border text-slate-400 hover:border-brand-500/50 hover:text-slate-200'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Results header */}
      <div className="flex items-center justify-between px-1">
        <p className="text-sm text-slate-500">
          {loading ? '—' : <><span className="text-white font-medium">{total}</span> jobs found</>}
        </p>
      </div>

      {/* Job cards */}
      {loading ? (
        <Loader text="Fetching jobs…" />
      ) : jobs.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-slate-500">No jobs match your search.</p>
          <button onClick={() => { setSearch(''); setType('All'); }} className="text-brand-400 text-sm mt-2 hover:underline">
            Clear filters
          </button>
        </div>
      ) : (
        <div className="space-y-3 animate-fade-in">
          {jobs.map((job) => (
            <div key={job._id} onClick={() => onSelect?.(job)}>
              <JobCard job={job} />
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {total > 10 && (
        <div className="flex items-center justify-center gap-2 mt-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="btn-ghost px-3 py-1.5 text-xs disabled:opacity-30"
          >
            ← Prev
          </button>
          <span className="text-sm text-slate-500">
            Page {page} of {Math.ceil(total / 10)}
          </span>
          <button
            onClick={() => setPage((p) => p + 1)}
            disabled={page >= Math.ceil(total / 10)}
            className="btn-ghost px-3 py-1.5 text-xs disabled:opacity-30"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}

function SearchIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
    </svg>
  );
}
