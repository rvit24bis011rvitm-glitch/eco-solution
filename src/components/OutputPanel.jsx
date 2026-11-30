import { useMemo } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import sampleData from '../data/sample-aqi.json'
import { computeAqi } from '../lib/aqi.js'

const axisProps = { stroke: '#475569', tick: { fill: '#94a3b8', fontSize: 11 } }
const tooltipStyle = { backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: 8, fontSize: 12 }

export default function OutputPanel({ stage, result, mode, contextLabel, dateLabel, trend, csvRows, csvErrors }) {
  const snapshots = useMemo(
    () =>
      sampleData.cities.map((item) => {
        const latest = item.readings[item.readings.length - 1]
        const computed = computeAqi(latest)
        return { city: item.city, aqi: computed.aqi, color: computed.category.hex }
      }),
    [],
  )

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-card sm:p-6">
      <div className="flex items-center gap-2">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-violet-400 text-xs font-bold text-slate-950">3</span>
        <h2 className="text-lg font-semibold text-white">Output</h2>
      </div>

      {stage !== 'done' && (
        <div className="mt-4 flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-slate-700 text-center">
          <p className="text-sm font-medium text-slate-300">Results appear here</p>
          <p className="mt-1 max-w-sm text-xs text-slate-500">
            After processing, you will see an AQI score, a colour-coded category, an advisory and charts.
          </p>
        </div>
      )}

      {stage === 'done' && mode === 'csv' && (
        <div className="mt-4">
          <p className="text-sm text-slate-300">
            Analysed <span className="font-semibold text-white">{csvRows.length}</span> row(s) from the uploaded data.
          </p>
          {csvRows.length > 0 && (
            <div className="mt-4 h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={csvRows} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis dataKey="city" {...axisProps} />
                  <YAxis domain={[0, 500]} {...axisProps} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="aqi" fill="#38bdf8" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-slate-400">
                <tr className="border-b border-slate-700">
                  <th className="py-2 pr-3">City</th>
                  <th className="py-2 pr-3">Date</th>
                  <th className="py-2 pr-3">AQI</th>
                  <th className="py-2 pr-3">Category</th>
                  <th className="py-2">Dominant</th>
                </tr>
              </thead>
              <tbody>
                {csvRows.map((row) => (
                  <tr key={row.id} className="border-b border-slate-800 text-slate-200">
                    <td className="py-2 pr-3">{row.city}</td>
                    <td className="py-2 pr-3">{row.date}</td>
                    <td className="py-2 pr-3 font-semibold text-white">{row.aqi}</td>
                    <td className="py-2 pr-3">{row.category}</td>
                    <td className="py-2">{row.dominant}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {csvErrors.length > 0 && (
            <ul className="mt-3 list-disc space-y-1 pl-5 text-xs text-amber-300">
              {csvErrors.map((message) => (
                <li key={message}>{message}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {stage === 'done' && mode !== 'csv' && result?.valid && (
        <>
          <div className="mt-4 grid gap-5 lg:grid-cols-3">
            <div
              className="rounded-2xl border p-5"
              style={{ borderColor: result.category.hex, background: `linear-gradient(160deg, ${result.category.hex}22, rgba(15,23,42,0))` }}
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-300">Air Quality Index</p>
              <p className="mt-1 text-5xl font-bold" style={{ color: result.category.hex }}>
                {result.aqi}
              </p>
              <p className="mt-1 text-lg font-semibold text-white">{result.category.label}</p>
              <p className="mt-3 text-xs text-slate-300">Dominant pollutant: {result.dominant}</p>
              <p className="mt-3 text-sm leading-relaxed text-slate-200">{result.category.advice}</p>
              <p className="mt-4 text-[11px] text-slate-400">
                {contextLabel} · {dateLabel}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 lg:col-span-2">
              <h3 className="text-sm font-semibold text-white">Pollutant sub-index</h3>
              <p className="mb-3 text-[11px] text-slate-400">Each bar is one pollutant's sub-index; the tallest becomes the AQI.</p>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={result.subIndices} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                    <XAxis dataKey="label" {...axisProps} />
                    <YAxis domain={[0, 500]} {...axisProps} />
                    <Tooltip
                      contentStyle={tooltipStyle}
                      formatter={(value, _name, item) => [`${value} (reading ${item.payload.value} ${item.payload.unit})`, 'Sub-index']}
                    />
                    <Bar dataKey="subIndex" radius={[5, 5, 0, 0]}>
                      {result.subIndices.map((item) => (
                        <Cell key={item.key} fill={item.label === result.dominant ? result.category.hex : '#38bdf8'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-3">
            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 lg:col-span-2">
              <h3 className="text-sm font-semibold text-white">7-day AQI trend</h3>
              {trend.length > 0 ? (
                <div className="mt-3 h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trend} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                      <XAxis dataKey="date" {...axisProps} tickFormatter={(value) => value.slice(5)} />
                      <YAxis domain={[0, 500]} {...axisProps} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Line type="monotone" dataKey="aqi" stroke="#34d399" strokeWidth={2} dot={{ r: 3 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="mt-3 text-xs text-slate-500">A trend needs several dated readings. Use a sample city to see one.</p>
              )}
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
              <h3 className="text-sm font-semibold text-white">Sample city snapshot</h3>
              <p className="mt-1 text-[11px] text-slate-500">Latest AQI from the sample file</p>
              <ul className="mt-3 space-y-2">
                {snapshots.map((item) => (
                  <li key={item.city} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 text-slate-300">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
                      {item.city}
                    </span>
                    <span className="font-semibold text-white">{item.aqi}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <p className="mt-4 text-[11px] leading-relaxed text-slate-500">
            Simplified linear interpolation of CPCB AQI breakpoints. For demonstration only, not for regulatory reporting.
          </p>
        </>
      )}
    </section>
  )
}
