import { useState } from 'react'
import { Upload, AlertTriangle, Info } from 'lucide-react'
import { shipments } from './data'

function Card({ title, note, children }) {
  return (
    <div className="mt-6 rounded-2xl bg-white p-6 shadow-sm">
      <h2 className="text-lg font-bold text-slate-800">{title}</h2>
      {note && <p className="mb-4 text-xs text-slate-400">{note}</p>}
      {children}
    </div>
  )
}

export function DocumentsPage() {
  const [files, setFiles] = useState([])
  const [decision, setDecision] = useState('pending')

  const rows = [
    { name: 'Supplier', invoice: 'MedPharma GmbH', packing: 'MedPharma GmbH' },
    { name: 'Buyer', invoice: 'Gulf Health Distribution LLC', packing: 'Gulf Health Distribution LLC' },
    { name: 'Product', invoice: 'Insulin glargine', packing: 'Insulin glargine' },
    { name: 'Quantity', invoice: '500', packing: '450' },
    { name: 'Gross weight', invoice: '1,240 kg', packing: '1,240 kg' },
    { name: 'Temperature', invoice: '2-8°C', packing: '2-8°C' },
  ]

  return (
    <>
      <Card title="Upload shipment documents" note="Sample document workflow. OCR integration comes later.">
        <label className="flex cursor-pointer flex-col items-center gap-3 rounded-xl border-2 border-dashed border-slate-300 p-8 text-slate-500 hover:border-teal-500">
          <Upload size={28} />
          <span className="text-sm">Upload invoice, packing list or shipping documents</span>
          <input
            type="file"
            multiple
            className="hidden"
            onChange={e => setFiles(Array.from(e.target.files).map(f => f.name))}
          />
        </label>
        {files.map(f => <p key={f} className="mt-2 text-sm text-slate-600">📄 {f}</p>)}
      </Card>

      <Card title="Document comparison" note="Commercial invoice vs packing list · Simulated extraction">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-slate-400">
                <th className="p-3">Field</th>
                <th className="p-3">Invoice</th>
                <th className="p-3">Packing list</th>
                <th className="p-3">Result</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(r => {
                const match = r.invoice === r.packing
                return (
                  <tr key={r.name} className="border-t border-slate-100">
                    <td className="p-3 font-medium">{r.name}</td>
                    <td className="p-3">{r.invoice}</td>
                    <td className="p-3">{r.packing}</td>
                    <td className="p-3">
                      {match
                        ? <span className="text-emerald-600">Match</span>
                        : <span className="font-semibold text-red-600">Mismatch</span>}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <span className="text-sm text-slate-600">1 discrepancy detected.</span>
          {decision === 'pending' && (
            <>
              <button onClick={() => setDecision('approved')} className="rounded-lg bg-teal-600 px-4 py-2 text-sm text-white">
                Approve
              </button>
              <button onClick={() => setDecision('rejected')} className="rounded-lg bg-slate-200 px-4 py-2 text-sm">
                Reject
              </button>
            </>
          )}
          {decision === 'approved' && <span className="text-sm text-emerald-600">Approved (demo only)</span>}
          {decision === 'rejected' && <span className="text-sm text-red-600">Rejected (demo only)</span>}
          {decision !== 'pending' && (
            <button onClick={() => setDecision('pending')} className="text-sm underline">Undo</button>
          )}
        </div>
      </Card>
    </>
  )
}

export function ColdChainPage({ onOpenML }) {
  const [onlyBreaches, setOnlyBreaches] = useState(false)

  const filtered = shipments.filter(s => {
    const breach = s.temp < s.range[0] || s.temp > s.range[1]
    return !onlyBreaches || breach
  })

  return (
    <Card title="Cold chain monitoring" note="Latest temperature readings per shipment">
      <div className="mb-5 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl bg-emerald-50 p-4">
          <p className="text-xs font-medium text-emerald-700">In range</p>
          <p className="text-2xl font-bold text-emerald-700">
            {shipments.filter(s => s.temp >= s.range[0] && s.temp <= s.range[1]).length}
          </p>
        </div>
        <div className="rounded-xl bg-red-50 p-4">
          <p className="text-xs font-medium text-red-600">Temperature breaches</p>
          <p className="text-2xl font-bold text-red-600">
            {shipments.filter(s => s.temp < s.range[0] || s.temp > s.range[1]).length}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onOpenML && onOpenML()}
          className="rounded-xl bg-teal-600 p-4 text-left text-white hover:bg-teal-700"
        >
          <p className="text-xs font-medium text-teal-100">ML tool</p>
          <p className="text-sm font-semibold">Predict delay risk →</p>
        </button>
      </div>
      <label className="mb-4 flex items-center gap-2 text-sm">
        <input type="checkbox" checked={onlyBreaches} onChange={e => setOnlyBreaches(e.target.checked)} />
        Show only temperature breaches
      </label>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="text-slate-400">
              <th className="p-3">Batch</th>
              <th className="p-3">Product</th>
              <th className="p-3">Required range</th>
              <th className="p-3">Temperature</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(s => {
              const ok = s.temp >= s.range[0] && s.temp <= s.range[1]
              return (
                <tr key={s.batch} className="border-t border-slate-100">
                  <td className="p-3 font-semibold">{s.batch}</td>
                  <td className="p-3">{s.product}</td>
                  <td className="p-3">{s.range[0]}–{s.range[1]}°C</td>
                  <td className="p-3 font-semibold">{s.temp}°C</td>
                  <td className="p-3">
                    {ok
                      ? <span className="text-emerald-600">In range</span>
                      : <span className="text-red-600">Breach</span>}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

export function TrackPage() {
  const [batch, setBatch] = useState(shipments[0].batch)
  const s = shipments.find(x => x.batch === batch) || shipments[0]

  const steps = [
    ['Shipment booked', 0],
    ['Collected from supplier', 15],
    ['Departed origin', 30],
    ['In transit', 50],
    ['Arrived at destination', 85],
    ['Delivered', 100],
  ]

  return (
    <div className="mt-6 grid gap-6 md:grid-cols-[260px_1fr]">
      <div className="rounded-2xl bg-white p-4 shadow-sm">
        <h2 className="mb-3 font-bold">Select shipment</h2>
        {shipments.map(x => (
          <button
            key={x.batch}
            onClick={() => setBatch(x.batch)}
            className={'mb-2 block w-full rounded-lg p-3 text-left text-sm ' +
              (x.batch === batch ? 'bg-teal-100 text-teal-700' : 'hover:bg-slate-100')}
          >
            <strong>{x.batch}</strong>
            <p className="text-xs text-slate-500">{x.from} → {x.to}</p>
            {x.exception && (
              <span className="mt-1 inline-block rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-600">
                {x.exception}
              </span>
            )}
          </button>
        ))}
      </div>

      <Card title={`Tracking: ${s.batch}`} note={`${s.fromCity} → ${s.toCity} · ETA ${s.eta}`}>
        <div className="mb-6 text-3xl font-bold text-teal-600">{s.progress}%</div>
        {s.exception && (
          <span className="mb-4 inline-block rounded-full bg-red-50 px-3 py-1 text-sm font-medium text-red-600">
            {s.exception}
          </span>
        )}
        <div className="h-2 rounded-full bg-slate-100">
          <div className="h-2 rounded-full bg-teal-600" style={{ width: `${s.progress}%` }} />
        </div>
        <div className="mt-6 space-y-5">
          {steps.map(([name, progress]) => (
            <div key={name} className="flex items-center gap-3">
              <span className={`h-4 w-4 rounded-full ${s.progress >= progress ? 'bg-teal-600' : 'bg-slate-200'}`} />
              <span className={s.progress >= progress ? 'text-slate-800' : 'text-slate-400'}>{name}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

export function QuotesPage() {
  const [mode, setMode] = useState('Air')
  const [weight, setWeight] = useState(500)
  const [cold, setCold] = useState(true)
  const [stage, setStage] = useState('draft')

  const rates = { Air: 4.5, Sea: 0.9, Road: 1.4 }
  const total = Math.round((350 + rates[mode] * Math.max(0, Number(weight) || 0)) * (cold ? 1.6 : 1))

  return (
    <Card title="Freight quotation" note="Illustrative rates only. Not connected to live carrier pricing.">
      <div className="grid max-w-md gap-4 text-sm">
        <label>Transport mode
          <select value={mode} onChange={e => { setMode(e.target.value); setStage('draft') }} className="mt-1 block w-full rounded-lg border p-2">
            <option>Air</option><option>Sea</option><option>Road</option>
          </select>
        </label>
        <label>Weight (kg)
          <input type="number" min="0" value={weight} onChange={e => { setWeight(e.target.value); setStage('draft') }} className="mt-1 block w-full rounded-lg border p-2" />
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={cold} onChange={e => { setCold(e.target.checked); setStage('draft') }} />
          Temperature-controlled shipment
        </label>
        <div className="rounded-xl bg-slate-50 p-4">
          <p className="text-xs text-slate-500">Estimated total</p>
          <p className="text-3xl font-bold">AED {total.toLocaleString()}</p>
        </div>
        {stage === 'draft' && <button onClick={() => setStage('pending')} className="rounded-lg bg-teal-600 p-3 text-white">Submit for approval</button>}
        {stage === 'pending' && (
          <div className="flex items-center gap-3">
            <span className="text-amber-600">Pending approval</span>
            <button onClick={() => setStage('approved')} className="rounded-lg bg-emerald-600 px-4 py-2 text-white">Approve</button>
          </div>
        )}
        {stage === 'approved' && <p className="font-semibold text-emerald-600">Quote approved (demo only)</p>}
      </div>
    </Card>
  )
}

export function NotificationsPage({ notifications, setNotifications, hideBreach = false }) {
  return (
    <Card title="Notifications" note="Click a notification to mark it as read">
      <button
        onClick={() => setNotifications(notifications.map(n => ({ ...n, read: true })))}
        className="mb-4 rounded-lg bg-slate-200 px-3 py-2 text-sm"
      >
        Mark all as read
      </button>
      <div className="space-y-3">
        {notifications.filter(n => !hideBreach || !/temperature|breach/i.test(n.text)).map(n => (
          <button
            key={n.id}
            onClick={() => setNotifications(notifications.map(x => x.id === n.id ? { ...x, read: true } : x))}
            className={'flex w-full items-center gap-3 rounded-lg border-l-4 p-4 text-left text-sm ' +
              (n.level === 'critical' ? 'border-red-500' : n.level === 'warning' ? 'border-amber-400' : 'border-slate-300') +
              (n.read ? ' bg-slate-50 text-slate-400' : ' bg-white shadow-sm')}
          >
            {n.level === 'critical'
              ? <AlertTriangle size={18} className="text-red-500" />
              : n.level === 'warning'
                ? <AlertTriangle size={18} className="text-amber-500" />
                : <Info size={18} className="text-slate-400" />}
            {n.text}
            {n.read && <span className="ml-auto">Read</span>}
          </button>
        ))}
      </div>
    </Card>
  )
}

export function SettingsPage({ emailAlerts, setEmailAlerts, breachAlerts, setBreachAlerts }) {
  const [language, setLanguage] = useState('English')

  return (
    <Card title="Settings" note="Preferences are saved in this browser. Email delivery needs a mail server, which is not connected in this demo.">
      <div className="grid max-w-md gap-4">
        <label className="flex justify-between rounded-lg border p-4 text-sm">
          Email alerts
          <input type="checkbox" checked={emailAlerts} onChange={e => setEmailAlerts(e.target.checked)} />
        </label>
        <label className="flex justify-between rounded-lg border p-4 text-sm">
          Temperature breach alerts
          <input type="checkbox" checked={breachAlerts} onChange={e => setBreachAlerts(e.target.checked)} />
        </label>
        <label className="text-sm">Language
          <select value={language} onChange={e => setLanguage(e.target.value)} className="mt-2 block w-full rounded-lg border p-2">
            <option>English</option>
            <option disabled>Arabic (coming soon)</option>
          </select>
        </label>
      </div>
    </Card>
  )
}
