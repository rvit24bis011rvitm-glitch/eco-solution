import { POLLUTANTS } from '../lib/aqi.js'

const MODES = [
  { id: 'sample', label: 'Sample city' },
  { id: 'manual', label: 'Manual entry' },
  { id: 'csv', label: 'CSV upload' },
]

export default function InputPanel({
  mode,
  onModeChange,
  city,
  cities,
  onCityChange,
  form,
  onFormChange,
  csvText,
  onCsvTextChange,
  onCsvFile,
  onAnalyze,
  stage,
  preview,
}) {
  const busy = stage === 'processing'

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-card sm:p-6">
      <div className="flex items-center gap-2">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-400 text-xs font-bold text-slate-950">1</span>
        <h2 className="text-lg font-semibold text-white">Input</h2>
      </div>
      <p className="mt-2 text-sm text-slate-400">Choose where the pollutant readings come from.</p>

      <div className="mt-4 grid grid-cols-3 gap-1 rounded-xl bg-slate-800/70 p-1 text-xs font-medium">
        {MODES.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onModeChange(item.id)}
            className={`rounded-lg px-2 py-2 transition ${
              mode === item.id ? 'bg-emerald-400 text-slate-950' : 'text-slate-300 hover:bg-slate-700'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {mode === 'sample' && (
        <div className="mt-5 space-y-4">
          <label htmlFor="city" className="block text-xs font-semibold uppercase tracking-wide text-slate-400">
            Demo city
          </label>
          <select
            id="city"
            value={city}
            onChange={(event) => onCityChange(event.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-emerald-400"
          >
            {cities.map((item) => (
              <option key={item.city} value={item.city}>
                {item.city}, {item.state}
              </option>
            ))}
          </select>

          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-200">
            Sample data only. These values are illustrative and are not live measurements.
          </div>

          <div className="grid grid-cols-2 gap-2">
            {POLLUTANTS.map((pollutant) => (
              <div key={pollutant.key} className="rounded-lg bg-slate-800/60 p-2">
                <p className="text-[11px] text-slate-400">{pollutant.label}</p>
                <p className="text-sm font-semibold text-white">
                  {form[pollutant.key]}{' '}
                  <span className="text-[10px] font-normal text-slate-400">{pollutant.unit}</span>
                </p>
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-500">Showing the latest day. Earlier days appear in the trend chart.</p>
        </div>
      )}

      {mode === 'manual' && (
        <div className="mt-5">
          <div className="grid gap-3 sm:grid-cols-2">
            {POLLUTANTS.map((pollutant) => (
              <label key={pollutant.key} className="block">
                <span className="text-xs font-medium text-slate-300">
                  {pollutant.label} <span className="text-slate-500">({pollutant.unit})</span>
                </span>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={form[pollutant.key]}
                  onChange={(event) => onFormChange(pollutant.key, event.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-emerald-400"
                />
              </label>
            ))}
          </div>
          <p className="mt-3 text-xs text-slate-500">CO is entered in mg/m³; all other pollutants are in µg/m³.</p>
        </div>
      )}

      {mode === 'csv' && (
        <div className="mt-5 space-y-3">
          <input
            type="file"
            accept=".csv,text/csv"
            onChange={(event) => onCsvFile(event.target.files?.[0])}
            className="block w-full text-xs text-slate-400 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-400 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-slate-950"
          />
          <textarea
            rows={6}
            value={csvText}
            onChange={(event) => onCsvTextChange(event.target.value)}
            placeholder={'city,date,pm25,pm10,no2,so2,co,o3\nDelhi,2026-11-30,155,258,78,27,2.0,47'}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 font-mono text-xs text-emerald-200 outline-none focus:border-emerald-400"
          />
          <p className="text-xs text-slate-500">
            Header: city,date,pm25,pm10,no2,so2,co,o3. Up to 50 rows are shown. You can also paste rows directly.
          </p>
        </div>
      )}

      <button
        type="button"
        onClick={onAnalyze}
        disabled={busy || (mode !== 'csv' && !preview.valid)}
        className="mt-5 w-full rounded-lg bg-emerald-400 px-4 py-3 text-sm font-bold text-slate-950 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
      >
        {busy ? 'Analysing…' : 'Run AQI analysis'}
      </button>

      {mode !== 'csv' && !preview.valid && (
        <p className="mt-2 text-xs text-rose-300">Fill in every pollutant with a non-negative number first.</p>
      )}
    </section>
  )
}
