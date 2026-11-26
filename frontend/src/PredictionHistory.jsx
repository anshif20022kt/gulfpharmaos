import { useCallback, useEffect, useState } from 'react'

export default function PredictionHistory({ refreshKey }) {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    try {
      setError('')
      const response = await fetch('/api/ml/history')
      if (!response.ok) throw new Error('Could not load prediction history.')
      setHistory(await response.json())
    } catch (err) {
      setError(err.message || 'Could not load prediction history.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load, refreshKey])

  const badge = level =>
    level === 'High'
      ? 'bg-red-50 text-red-600'
      : level === 'Medium'
        ? 'bg-amber-50 text-amber-600'
        : 'bg-teal-50 text-teal-700'

  return (
    <section className="rounded-2xl bg-white p-6 shadow-sm">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Prediction history</h2>
          <p className="mt-1 text-sm text-slate-500">Previously generated shipment risk assessments.</p>
        </div>
        <button
          type="button"
          onClick={load}
          className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
        >
          Refresh
        </button>
      </div>

      {error && <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {loading ? (
        <p className="text-sm text-slate-500">Loading...</p>
      ) : history.length === 0 ? (
        <p className="text-sm text-slate-500">No predictions yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-slate-500">
                <th className="px-3 py-3">ID</th>
                <th className="px-3 py-3">Mode</th>
                <th className="px-3 py-3">Result</th>
                <th className="px-3 py-3">Probability</th>
                <th className="px-3 py-3">Risk</th>
                <th className="px-3 py-3">Date</th>
              </tr>
            </thead>
            <tbody>
              {history.map(item => (
                <tr key={item.id} className="border-b border-slate-50">
                  <td className="px-3 py-4 font-medium text-slate-700">#{item.id}</td>
                  <td className="px-3 py-4 text-slate-600">{item.transport_mode}</td>
                  <td className="px-3 py-4 font-medium text-slate-700">{item.result}</td>
                  <td className="px-3 py-4 text-slate-600">{item.delay_probability_percent}%</td>
                  <td className="px-3 py-4">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${badge(item.risk_level)}`}>
                      {item.risk_level}
                    </span>
                  </td>
                  <td className="px-3 py-4 text-slate-500">{new Date(item.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
