import { useEffect, useMemo, useRef, useState } from 'react'
import sampleData from './data/sample-aqi.json'
import { buildTrend, computeAqi, POLLUTANTS } from './lib/aqi.js'
import { parseCsv } from './lib/csv.js'
import InputPanel from './components/InputPanel.jsx'
import ProcessingPanel from './components/ProcessingPanel.jsx'
import OutputPanel from './components/OutputPanel.jsx'

function formFromReading(reading) {
  return Object.fromEntries(POLLUTANTS.map((pollutant) => [pollutant.key, String(reading[pollutant.key])]))
}

const STEPS = [
  { id: 1, label: 'Input' },
  { id: 2, label: 'Processing' },
  { id: 3, label: 'Output' },
]

export default function App() {
  const [mode, setMode] = useState('sample')
  const [city, setCity] = useState(sampleData.cities[0].city)
  const [form, setForm] = useState(() => formFromReading(sampleData.cities[0].readings.at(-1)))
  const [csvText, setCsvText] = useState('')
  const [stage, setStage] = useState('idle')
  const [result, setResult] = useState(null)
  const [csvRows, setCsvRows] = useState([])
  const [csvErrors, setCsvErrors] = useState([])
  const timer = useRef(null)

  const selectedCity = useMemo(
    () => sampleData.cities.find((item) => item.city === city) ?? sampleData.cities[0],
    [city],
  )
  const latestReading = selectedCity.readings.at(-1)
  const activeReading = mode === 'sample' ? latestReading : form
  const preview = useMemo(() => computeAqi(activeReading), [activeReading])
  const trend = useMemo(() => (mode === 'sample' ? buildTrend(selectedCity.readings) : []), [mode, selectedCity])
  const activeStep = stage === 'done' ? 3 : stage === 'processing' ? 2 : 1

  useEffect(() => () => clearTimeout(timer.current), [])

  const resetOutput = () => {
    clearTimeout(timer.current)
    setStage('idle')
    setResult(null)
    setCsvRows([])
    setCsvErrors([])
  }

  const handleModeChange = (nextMode) => {
    resetOutput()
    setMode(nextMode)
  }

  const handleCityChange = (nextCity) => {
    resetOutput()
    setCity(nextCity)
    const next = sampleData.cities.find((item) => item.city === nextCity)
    if (next) setForm(formFromReading(next.readings.at(-1)))
  }

  const handleFormChange = (key, value) => {
    resetOutput()
    setForm((current) => ({ ...current, [key]: value }))
  }

  const handleCsvTextChange = (text) => {
    resetOutput()
    setCsvText(text)
  }

  const handleCsvFile = async (file) => {
    if (!file) return
    const text = await file.text()
    handleCsvTextChange(text)
  }

  const handleAnalyze = () => {
    resetOutput()
    setStage('processing')
    timer.current = setTimeout(() => {
      if (mode === 'csv') {
        const parsed = parseCsv(csvText)
        setCsvRows(parsed.rows)
        setCsvErrors(parsed.errors)
      } else {
        setResult(computeAqi(mode === 'sample' ? latestReading : form))
      }
      setStage('done')
    }, 650)
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-gradient-to-br from-slate-900 via-slate-950 to-emerald-950/40">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-emerald-300">
              Environmental problem: air pollution
            </span>
            <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-amber-300">
              Sample data only
            </span>
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">AirWatch India</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Turn raw pollutant readings into a clear AQI score, category and advisory — through a visible Input → Processing → Output flow.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <nav aria-label="Workflow steps" className="mb-6 flex flex-wrap gap-2 text-xs font-medium">
          {STEPS.map((step) => (
            <span
              key={step.id}
              className={`rounded-full px-3 py-1.5 ${
                activeStep === step.id ? 'bg-emerald-400 text-slate-950' : 'bg-slate-800 text-slate-400'
              }`}
            >
              {step.id}. {step.label}
            </span>
          ))}
        </nav>

        <div className="grid gap-6 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <InputPanel
              mode={mode}
              onModeChange={handleModeChange}
              city={city}
              cities={sampleData.cities}
              onCityChange={handleCityChange}
              form={form}
              onFormChange={handleFormChange}
              csvText={csvText}
              onCsvTextChange={handleCsvTextChange}
              onCsvFile={handleCsvFile}
              onAnalyze={handleAnalyze}
              stage={stage}
              preview={preview}
            />
          </div>
          <div className="space-y-6 lg:col-span-3">
            <ProcessingPanel stage={stage} preview={mode === 'csv' ? null : preview} />
            <OutputPanel
              stage={stage}
              result={result}
              mode={mode}
              contextLabel={mode === 'sample' ? `${city} (sample)` : 'Manual entry'}
              dateLabel={mode === 'sample' ? latestReading.date : 'entered readings'}
              trend={trend}
              csvRows={csvRows}
              csvErrors={csvErrors}
            />
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-800 px-4 py-6 text-center text-[11px] text-slate-500">
        AirWatch India is a teaching prototype. It does not use live data and is not a substitute for official CPCB advisories.
      </footer>
    </div>
  )
}
