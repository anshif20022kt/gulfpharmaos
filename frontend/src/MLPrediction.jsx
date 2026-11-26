import { useState } from 'react'
import PredictionHistory from './PredictionHistory.jsx'
import BatchPrediction from './BatchPrediction.jsx'
import { Activity, AlertTriangle, CheckCircle2, LoaderCircle } from 'lucide-react'

const initialForm = {
  transport_mode: 'Air',
  planned_transit_days: 3,
  route_risk_score: 70,
  carrier_reliability_score: 65,
  customs_risk_score: 60,
  weather_risk_score: 40,
  documentation_complete: false,
  departure_delay_hours: 4,
  congestion_score: 55,
  handover_count: 3,
}

const fields = [
  ['planned_transit_days', 'Planned transit days', 1, 365],
  ['route_risk_score', 'Route risk score', 0, 100],
  ['carrier_reliability_score', 'Carrier reliability', 0, 100],
  ['customs_risk_score', 'Customs risk score', 0, 100],
  ['weather_risk_score', 'Weather risk score', 0, 100],
  ['departure_delay_hours', 'Departure delay (hours)', 0, 1000],
  ['congestion_score', 'Congestion score', 0, 100],
  ['handover_count', 'Number of handovers', 0, 100],
]

export default function MLPrediction() {
  const [form, setForm] = useState(initialForm)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [historyKey, setHistoryKey] = useState(0)

  function updateField(name, value) {
    setForm(previous => ({ ...previous, [name]: value }))
    setResult(null)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setLoading(true)
    setError('')
    setResult(null)

    const payload = {
      ...form,
      planned_transit_days: Number(form.planned_transit_days),
      route_risk_score: Number(form.route_risk_score),
      carrier_reliability_score: Number(form.carrier_reliability_score),
      customs_risk_score: Number(form.customs_risk_score),
      weather_risk_score: Number(form.weather_risk_score),
      departure_delay_hours: Number(form.departure_delay_hours),
      congestion_score: Number(form.congestion_score),
      handover_count: Number(form.handover_count),
    }

    try {
      const response = await fetch('/api/ml/predict-delay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Prediction request failed')
      }

      setResult(data)
      setHistoryKey(key => key + 1)
    } catch (err) {
      setError(err.message || 'Could not connect to the prediction API.')
    } finally {
      setLoading(false)
    }
  }

  const riskColor = result?.risk_level === 'High'
    ? 'text-red-600 bg-red-50'
    : result?.risk_level === 'Medium'
      ? 'text-amber-600 bg-amber-50'
      : 'text-teal-700 bg-teal-50'

  return (
    <div className="mt-6 space-y-6">
    <div className="grid gap-6 xl:grid-cols-[1.4fr_0.8fr]">
      <form onSubmit={handleSubmit} className="rounded-2xl bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-teal-50 p-3 text-teal-700">
            <Activity size={24} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-800">Shipment risk assessment</h2>
            <p className="text-sm text-slate-500">Enter operational factors to estimate delay risk.</p>
          </div>
        </div>

        <div className="mb-5">
          <label className="mb-2 block text-sm font-medium text-slate-700">Transport mode</label>
          <select
            value={form.transport_mode}
            onChange={e => updateField('transport_mode', e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white p-3 text-sm outline-none focus:border-teal-500"
          >
            <option>Air</option>
            <option>Sea</option>
            <option>Road</option>
          </select>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map(([name, label, min, max]) => (
            <div key={name}>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                {label}
              </label>
              <input
                type="number"
                min={min}
                max={max}
                step={name === 'departure_delay_hours' ? '0.1' : '1'}
                required
                value={form[name]}
                onChange={e => updateField(name, e.target.value)}
                className="w-full rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-teal-500"
              />
            </div>
          ))}
        </div>

        <label className="mt-5 flex cursor-pointer items-center gap-3 rounded-lg bg-slate-50 p-4 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={form.documentation_complete}
            onChange={e => updateField('documentation_complete', e.target.checked)}
            className="h-4 w-4 accent-teal-600"
          />
          Shipment documentation is complete
        </label>

        <button
          type="submit"
          disabled={loading}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-3 font-semibold text-white hover:bg-teal-700 disabled:opacity-60"
        >
          {loading ? <LoaderCircle size={18} className="animate-spin" /> : <Activity size={18} />}
          {loading ? 'Analyzing shipment...' : 'Predict shipment delay'}
        </button>

        {error && (
          <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}
      </form>

      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-800">Prediction results</h2>
        <p className="mt-1 text-sm text-slate-500">Model assessment appears here after submission.</p>

        {!result ? (
          <div className="mt-8 rounded-xl border border-dashed border-slate-300 p-8 text-center">
            <Activity size={36} className="mx-auto text-slate-300" />
            <p className="mt-3 font-medium text-slate-600">Awaiting shipment data</p>
            <p className="mt-1 text-sm text-slate-400">Submit the form to generate a prediction.</p>
          </div>
        ) : (
          <div className="mt-6">
            <div className={`rounded-xl p-5 ${riskColor}`}>
              <p className="text-sm font-medium">Predicted outcome</p>
              <p className="mt-1 text-3xl font-bold">{result.result}</p>
              <p className="mt-2 text-sm font-semibold">{result.risk_level} risk</p>
            </div>

            <div className="mt-5">
              <div className="mb-2 flex justify-between text-sm">
                <span className="font-medium text-slate-600">Delay probability</span>
                <strong className="text-slate-800">{result.delay_probability_percent}%</strong>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-teal-600 transition-all"
                  style={{ width: `${result.delay_probability_percent}%` }}
                />
              </div>
            </div>

            <div className="mt-5 flex items-start gap-2 rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
              {result.prediction === 1
                ? <AlertTriangle size={18} className="shrink-0 text-amber-600" />
                : <CheckCircle2 size={18} className="shrink-0 text-teal-600" />}
              {result.prediction === 1
                ? 'The model identifies this shipment as at risk of delay.'
                : 'The model predicts this shipment will arrive on time.'}
            </div>

            <p className="mt-4 text-xs leading-5 text-slate-400">
              Experimental model trained on synthetic shipment data. This prediction
              is for demonstration and must not be used as an operational decision
              without validation against real shipment history.
            </p>
          </div>
        )}
      </div>
    </div>
    <BatchPrediction />
    <PredictionHistory refreshKey={historyKey} />
    </div>
  )
}
