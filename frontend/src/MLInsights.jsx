import { useEffect, useState } from 'react'

const labels = {
  departure_delay_hours: 'Departure delay',
  documentation_complete: 'Documentation',
  congestion_score: 'Congestion',
  customs_risk_score: 'Customs risk',
  weather_risk_score: 'Weather risk',
  route_risk_score: 'Route risk',
  planned_transit_days: 'Planned transit days',
  carrier_reliability_score: 'Carrier reliability',
  transport_mode: 'Transport mode',
  handover_count: 'Handovers',
}

function Card({ title, note, children }) {
  return (
    <div className="mt-6 rounded-2xl bg-white p-6 shadow-sm">
      <h2 className="text-lg font-bold text-slate-800">{title}</h2>
      <p className="mb-4 text-xs text-slate-400">{note}</p>
      {children}
    </div>
  )
}

function BarRow({ label, text, percent, color }) {
  return (
    <div className="mb-3">
      <div className="mb-1 flex justify-between text-sm">
        <span className="text-slate-600">{label}</span>
        <strong className="text-slate-800">{text}</strong>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-slate-100">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${Math.min(percent, 100)}%` }} />
      </div>
    </div>
  )
}

export default function MLInsights() {
  const [importance, setImportance] = useState([])
  const [modes, setModes] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    async function load() {
      try {
        const [a, b] = await Promise.all([
          fetch('/api/ml/feature-importance'),
          fetch('/api/ml/delay-by-mode'),
        ])
        if (!a.ok || !b.ok) throw new Error('Could not load ML insights.')
        setImportance(await a.json())
        setModes(await b.json())
      } catch (err) {
        setError(err.message || 'Could not load ML insights.')
      }
    }
    load()
  }, [])

  const topScore = importance.length ? importance[0].importance : 1

  return (
    <>
      {error && <p className="mt-6 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <Card
        title="What drives shipment delays?"
        note="Feature importance from the trained model · Synthetic data"
      >
        {importance.map(item => (
          <BarRow
            key={item.feature}
            label={labels[item.feature] || item.feature}
            text={`${(item.importance * 100).toFixed(1)}%`}
            percent={(item.importance / topScore) * 100}
            color="bg-teal-600"
          />
        ))}
      </Card>

      <Card
        title="Delay rate by transport mode"
        note="From the historical shipment dataset · Synthetic data"
      >
        {modes.map(item => (
          <BarRow
            key={item.transport_mode}
            label={`${item.transport_mode} (${item.shipments.toLocaleString()} shipments)`}
            text={`${item.delay_rate_percent}%`}
            percent={item.delay_rate_percent}
            color="bg-amber-500"
          />
        ))}
      </Card>
    </>
  )
}
