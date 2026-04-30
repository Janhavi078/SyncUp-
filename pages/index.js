import { useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import JobListing from '../components/jobs/JobListing';
import Button from '../components/shared/Button';
import { useDropzone } from 'react-dropzone';
import { applicationsAPI } from '../lib/api';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import { formatDistanceToNow } from 'date-fns';
import clsx from 'clsx';

export default function Home() {
  const { isLoggedIn } = useAuth();
  const router = useRouter();
  const [selectedJob, setSelectedJob] = useState(null);
  const [applyOpen, setApplyOpen]     = useState(false);

  return (
    <>
      <Head><title>Syncup — Find your next role</title></Head>

      {/* Hero */}
      <section className="relative border-b border-surface-border overflow-hidden">
        {/* Background grid */}
        <div className="absolute inset-0 bg-grid-pattern opacity-40 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-b from-brand-500/5 via-transparent to-transparent pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-16 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-brand-500/30 bg-brand-500/5 text-brand-400 text-xs font-mono mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse-slow" />
            AI-powered matching — powered by Azure OpenAI
          </div>

          <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-6xl text-white leading-tight mb-4">
            Find jobs that <span className="gradient-text">match your skills</span>
          </h1>
          <p className="text-slate-400 text-lg max-w-xl mx-auto mb-8 leading-relaxed">
            Upload your resume once. Our AI scores your match percentage for every job — no guessing, no wasted applications.
          </p>

          {!isLoggedIn && (
            <div className="flex items-center justify-center gap-3">
              <Button size="lg" onClick={() => router.push('/login?tab=register')}>
                Get started free
              </Button>
              <Button variant="ghost" size="lg" onClick={() => router.push('/login')}>
                Log in
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* Main layout */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className={clsx('grid gap-6', selectedJob ? 'lg:grid-cols-[1fr_420px]' : 'grid-cols-1 max-w-2xl mx-auto')}>
          {/* Job listing */}
          <JobListing onSelect={setSelectedJob} />

          {/* Job detail panel */}
          {selectedJob && (
            <aside className="animate-slide-up">
              <div className="card p-6 sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto">
                <div className="flex items-start justify-between gap-3 mb-5">
                  <div>
                    <h2 className="font-display font-bold text-xl text-white">{selectedJob.title}</h2>
                    <p className="text-slate-400 mt-0.5">{selectedJob.company}</p>
                  </div>
                  <button
                    onClick={() => setSelectedJob(null)}
                    className="text-slate-500 hover:text-white w-7 h-7 rounded-lg hover:bg-surface-hover flex items-center justify-center transition-all"
                  >
                    ✕
                  </button>
                </div>

                {/* Meta */}
                <div className="flex flex-wrap gap-2 mb-5">
                  {selectedJob.location && (
                    <span className="tag">📍 {selectedJob.location}</span>
                  )}
                  {selectedJob.type && (
                    <span className="tag">⏱ {selectedJob.type}</span>
                  )}
                  {selectedJob.salary && (
                    <span className="tag text-accent-green">💰 {selectedJob.salary}</span>
                  )}
                  {selectedJob.createdAt && (
                    <span className="tag">🕐 {formatDistanceToNow(new Date(selectedJob.createdAt), { addSuffix: true })}</span>
                  )}
                </div>

                {/* Description */}
                <div className="mb-5">
                  <h3 className="text-xs font-mono text-slate-500 uppercase tracking-widest mb-2">About the role</h3>
                  <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
                    {selectedJob.description}
                  </p>
                </div>

                {/* Requirements */}
                {selectedJob.requirements && (
                  <div className="mb-5">
                    <h3 className="text-xs font-mono text-slate-500 uppercase tracking-widest mb-2">Requirements</h3>
                    <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
                      {selectedJob.requirements}
                    </p>
                  </div>
                )}

                {/* Skills */}
                {selectedJob.skills?.length > 0 && (
                  <div className="mb-6">
                    <h3 className="text-xs font-mono text-slate-500 uppercase tracking-widest mb-2">Skills</h3>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedJob.skills.map((s) => <span key={s} className="tag">{s}</span>)}
                    </div>
                  </div>
                )}

                {/* Apply CTA */}
                {isLoggedIn ? (
                  <Button className="w-full" onClick={() => setApplyOpen(true)}>
                    Apply Now
                  </Button>
                ) : (
                  <Button className="w-full" onClick={() => router.push('/login')}>
                    Log in to Apply
                  </Button>
                )}
              </div>
            </aside>
          )}
        </div>
      </section>

      {/* Apply Modal */}
      {applyOpen && selectedJob && (
        <ApplyModal job={selectedJob} onClose={() => setApplyOpen(false)} />
      )}
    </>
  );
}

// ─── Apply modal with resume upload ──────────────────────────────────────────
function ApplyModal({ job, onClose }) {
  const [file, setFile]       = useState(null);
  const [cover, setCover]     = useState('');
  const [loading, setLoading] = useState(false);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { 'application/pdf': ['.pdf'] },
    maxFiles: 1,
    onDrop: ([f]) => setFile(f),
  });

  const handleSubmit = async () => {
    if (!file) { toast.error('Please attach your resume (PDF)'); return; }
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('resume', file);
      fd.append('coverLetter', cover);
      await applicationsAPI.apply(job._id, fd);
      toast.success('Application submitted! AI is scoring your match…');
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50" onClick={onClose}>
      <div
        className="card w-full max-w-md p-6 shadow-2xl shadow-black/60 animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="font-display font-bold text-lg text-white">Apply for role</h2>
            <p className="text-sm text-slate-400">{job.title} · {job.company}</p>
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">✕</button>
        </div>

        {/* Resume drop */}
        <div
          {...getRootProps()}
          className={clsx(
            'border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all mb-4',
            isDragActive
              ? 'border-brand-500 bg-brand-500/5'
              : file
              ? 'border-accent-green/50 bg-accent-green/5'
              : 'border-surface-border hover:border-brand-500/50 hover:bg-surface-hover'
          )}
        >
          <input {...getInputProps()} />
          {file ? (
            <div>
              <p className="text-accent-green font-medium text-sm">✓ {file.name}</p>
              <p className="text-xs text-slate-500 mt-1">{(file.size / 1024).toFixed(0)} KB</p>
            </div>
          ) : (
            <div>
              <p className="text-slate-400 text-sm">Drop your resume here</p>
              <p className="text-xs text-slate-600 mt-1">PDF only · max 5 MB</p>
            </div>
          )}
        </div>

        {/* Cover letter */}
        <textarea
          className="input min-h-28 resize-none mb-5"
          placeholder="Cover letter (optional) — tell them why you're a great fit…"
          value={cover}
          onChange={(e) => setCover(e.target.value)}
        />

        <div className="flex gap-3">
          <Button variant="ghost" className="flex-1" onClick={onClose}>Cancel</Button>
          <Button className="flex-1" loading={loading} onClick={handleSubmit}>
            Submit Application
          </Button>
        </div>
      </div>
    </div>
  );
}
