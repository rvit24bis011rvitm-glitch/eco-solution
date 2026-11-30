const STEPS = [
  'Validate the six pollutant readings',
  'Interpolate each pollutant sub-index',
  'Take the maximum sub-index as AQI',
  'Assign a category and health advisory',
]

export default function ProcessingPanel({ stage, preview }) {
  const complete = stage === 'done'
  const busy = stage === 'processing'

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-card sm:p-6">
      <div className="flex items-center gap-2">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-sky-400 text-xs font-bold text-slate-950">2</span>
        <h2 className="text-lg font-semibold text-white">Processing</h2>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {STEPS.map((label, index) => (
          <div key={label} className="flex items-start gap-2 rounded-lg bg-slate-950/60 p-2.5">
            <span
              className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                complete ? 'bg-emerald-400 text-slate-950' : busy ? 'animate-pulse bg-sky-400 text-slate-950' : 'bg-slate-700 text-slate-400'
              }`}
            >
              {complete ? '✓' : index + 1}
            </span>
            <span className="text-xs leading-relaxed text-slate-300">{label}</span>
          </div>
        ))}
      </div>

      {complete && preview?.valid && (
        <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-100">
          <p className="font-semibold">AQI = max(sub-indices) = {preview.aqi}</p>
          <p className="mt-1 text-emerald-200/80">Highest sub-index from: {preview.dominant}</p>
        </div>
      )}
      {busy && <p className="mt-4 text-xs text-sky-300">Running the deterministic calculation…</p>}
      {stage === 'idle' && <p className="mt-4 text-xs text-slate-500">Press “Run AQI analysis” to start this stage.</p>}
    </section>
  )
}
