import { useState } from 'react'
import { LoaderCircle, Upload } from 'lucide-react'

const badge = level =>
  level === 'High'
    ? 'bg-red-50 text-red-600'
    : level === 'Medium'
      ? 'bg-amber-50 text-amber-600'
      : 'bg-teal-50 text-teal-700'

export default function BatchPrediction() {
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [data, setData] = useState(null)

  async function handleUpload() {
    if (!file) return
    setLoading(true)
    setError('')
    setData(null)
    try {
      const body = new FormData()
      body.append('file', file)
      const response = await fetch('/api/ml/predict-batch', { method: 'POST', body })
      const json = await response.json()
      if (!response.ok) {
        throw new Error(typeof json.detail === 'string' ? json.detail : 'Batch prediction failed.')
      }
      setData(json)
    } catch (err) {
      setError(err.message || 'Could not connect to the prediction API.')
    } finally {
      setLoading(false)
    }
  }

  function downloadResults() {
    const quote = value => `"${String(value).replace(/"/g, '""')}"`
    const header = 'id,transport_mode,result,delay_probability_percent,risk_level'
    const lines = data.rows.map(r =>
      [quote(r.id), r.transport_mode, r.result, r.delay_probability_percent, r.risk_level].join(',')
    )
    const blob = new Blob([[header, ...lines].join('\n')], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'batch_predictions.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <section className="rounded-2xl bg-white p-6 shadow-sm">
      <h2 className="text-lg font-bold text-slate-800">Batch prediction</h2>
      <p className="mt-1 text-sm text-slate-500">
        Upload a CSV of shipments and get a delay risk for every row (up to 1,000 rows).
        Required columns: transport_mode, planned_transit_days, route_risk_score,
        carrier_reliability_score, customs_risk_score, weather_risk_score,
        documentation_complete, departure_delay_hours, congestion_score, handover_count.
        An optional batch column is used as the row label.
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <label className="flex cursor-pointer items-center gap-2 rounded-xl border-2 border-dashed border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-600 hover:border-teal-500">
          <Upload size={16} />
          {file ? file.name : 'Click here to choose a CSV file'}
          <input
            type="file"
            className="hidden"
            onChange={e => {
              setFile(e.target.files[0] || null)
              setData(null)
              setError('')
              e.target.value = ''
            }}
          />
        </label>
        <button
          type="button"
          onClick={handleUpload}
          disabled={!file || loading}
          className="flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-50"
        >
          {loading ? <LoaderCircle size={16} className="animate-spin" /> : <Upload size={16} />}
          {loading ? 'Analyzing...' : 'Predict all rows'}
        </button>
      </div>

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {data && (
        <div className="mt-6">
          <div className="grid gap-4 sm:grid-cols-4">
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs text-slate-500">Shipments</p>
              <p className="text-2xl font-bold text-slate-800">{data.total}</p>
            </div>
            <div className="rounded-xl bg-amber-50 p-4">
              <p className="text-xs text-amber-700">Predicted delayed</p>
              <p className="text-2xl font-bold text-amber-700">{data.delayed}</p>
            </div>
            <div className="rounded-xl bg-red-50 p-4">
              <p className="text-xs text-red-600">High risk</p>
              <p className="text-2xl font-bold text-red-600">{data.high_risk}</p>
            </div>
            <div className="rounded-xl bg-teal-50 p-4">
              <p className="text-xs text-teal-700">Average probability</p>
              <p className="text-2xl font-bold text-teal-700">{data.average_probability_percent}%</p>
            </div>
          </div>

          <div className="mt-5 flex justify-end">
            <button
              type="button"
              onClick={downloadResults}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Download results (CSV)
            </button>
          </div>

          <div className="mt-3 max-h-96 overflow-auto">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-white">
                <tr className="border-b border-slate-100 text-slate-500">
                  <th className="px-3 py-3">Shipment</th>
                  <th className="px-3 py-3">Mode</th>
                  <th className="px-3 py-3">Result</th>
                  <th className="px-3 py-3">Probability</th>
                  <th className="px-3 py-3">Risk</th>
                </tr>
              </thead>
              <tbody>
                {data.rows.map((row, index) => (
                  <tr key={index} className="border-b border-slate-50">
                    <td className="px-3 py-3 font-medium text-slate-700">{row.id}</td>
                    <td className="px-3 py-3 text-slate-600">{row.transport_mode}</td>
                    <td className="px-3 py-3 text-slate-700">{row.result}</td>
                    <td className="px-3 py-3 text-slate-600">{row.delay_probability_percent}%</td>
                    <td className="px-3 py-3">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${badge(row.risk_level)}`}>
                        {row.risk_level}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="mt-4 text-xs text-slate-400">{data.disclaimer}</p>
        </div>
      )}
    </section>
  )
}
