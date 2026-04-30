export default function Footer() {
  return (
    <footer className="border-t border-surface-border mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-xs text-slate-500 font-mono">
          © {new Date().getFullYear()} Syncup — AI-powered job matching
        </p>
        <div className="flex items-center gap-4 text-xs text-slate-500">
          <span>Built with Next.js + Azure OpenAI</span>
        </div>
      </div>
    </footer>
  );
}
