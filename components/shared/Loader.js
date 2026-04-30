export default function Loader({ text = 'Loading…', fullPage = false }) {
  if (fullPage) {
    return (
      <div className="fixed inset-0 bg-surface flex flex-col items-center justify-center z-50">
        <Spinner />
        {text && <p className="mt-4 text-slate-500 text-sm font-body">{text}</p>}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3">
      <Spinner />
      {text && <p className="text-slate-500 text-sm">{text}</p>}
    </div>
  );
}

function Spinner() {
  return (
    <div className="relative w-10 h-10">
      <div className="absolute inset-0 rounded-full border-2 border-surface-border" />
      <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-brand-500 animate-spin" />
    </div>
  );
}
