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

const groupOptions = [
  ['transport_mode', 'Transport mode'],
  ['documentation_complete', 'Documentation'],
  ['customs_band', 'Customs risk'],
]

const metricOptions = [
  ['delay_rate_percent', 'Delay rate', '%'],
  ['avg_departure_delay', 'Avg departure delay', ' h'],
  ['avg_congestion', 'Avg congestion', ''],
  ['avg_customs_risk', 'Avg customs risk', ''],
  ['avg_route_risk', 'Avg route risk', ''],
]

function Card({ title, note, children }) {
  return (
    <div className="mt-6 rounded-2xl bg-white p-6 shadow-sm">
      <h2 className="text-lg font-bold text-slate-800">{title}</h2>
      <p className="mb-4 text-xs text-slate-400">{note}</p>
      {children}
    </div>
  )
}

function Switch({ options, value, onChange }) {
  return (
    <div className="inline-flex flex-wrap overflow-hidden rounded-lg border border-slate-200">
      {options.map(([key, label]) => (
        <button
          type="button"
          key={key}
          onClick={() => onChange(key)}
          className={
            'px-4 py-2 text-sm font-medium ' +
            (value === key ? 'bg-teal-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-50')
          }
        >
          {label}
        </button>
      ))}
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
  const [rows, setRows] = useState([])
  const [groupBy, setGroupBy] = useState('transport_mode')
  const [metric, setMetric] = useState('delay_rate_percent')
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadImportance() {
      try {
        const res = await fetch('/api/ml/feature-importance')
        if (!res.ok) throw new Error('Could not load feature importance.')
        setImportance(await res.json())
      } catch (err) {
        setError(err.message || 'Could not load ML insights.')
      }
    }
    loadImportance()
  }, [])

  useEffect(() => {
    async function loadCompare() {
      try {
        setError('')
        const res = await fetch(`/api/ml/compare?group_by=${groupBy}`)
        if (!res.ok) throw new Error('Could not load comparison.')
        setRows(await res.json())
      } catch (err) {
        setError(err.message || 'Could not load comparison.')
      }
    }
    loadCompare()
  }, [groupBy])

  const topScore = importance.length ? importance[0].importance : 1
  const metricInfo = metricOptions.find(m => m[0] === metric)
  const maxValue = Math.max(...rows.map(r => r[metric]), 1)

  return (
    <>
      {error && <p className="mt-6 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <Card
        title="Compare shipment groups"
        note="Switch the grouping and the metric to compare · Historical dataset (synthetic)"
      >
        <div className="mb-5 flex flex-wrap items-center gap-x-8 gap-y-4">
          <div>
            <p className="mb-2 text-xs font-medium text-slate-500">Group by</p>
            <Switch options={groupOptions} value={groupBy} onChange={setGroupBy} />
          </div>
          <div>
            <p className="mb-2 text-xs font-medium text-slate-500">Metric</p>
            <Switch options={metricOptions.map(m => [m[0], m[1]])} value={metric} onChange={setMetric} />
          </div>
        </div>

        {rows.map(row => (
          <BarRow
            key={row.group}
            label={`${row.group} (${row.shipments.toLocaleString()} shipments)`}
            text={`${row[metric]}${metricInfo[2]}`}
            percent={metric === 'delay_rate_percent' ? row[metric] : (row[metric] / maxValue) * 100}
            color={metric === 'delay_rate_percent' ? 'bg-amber-500' : 'bg-teal-600'}
          />
        ))}

        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-slate-500">
                <th className="px-3 py-3">Group</th>
                <th className="px-3 py-3">Shipments</th>
                {metricOptions.map(m => (
                  <th key={m[0]} className={'px-3 py-3 ' + (m[0] === metric ? 'text-teal-700' : '')}>{m[1]}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(row => (
                <tr key={row.group} className="border-b border-slate-50">
                  <td className="px-3 py-3 font-medium text-slate-700">{row.group}</td>
                  <td className="px-3 py-3 text-slate-600">{row.shipments.toLocaleString()}</td>
                  {metricOptions.map(m => (
                    <td
                      key={m[0]}
                      className={'px-3 py-3 ' + (m[0] === metric ? 'font-semibold text-teal-700' : 'text-slate-600')}
                    >
                      {row[m[0]]}{m[2]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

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
    </>
  )
}
