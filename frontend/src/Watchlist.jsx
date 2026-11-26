import { AlertTriangle, Plane, Truck, Ship, Thermometer, CircleCheck } from 'lucide-react'

const modeIcon = { Air: Plane, Sea: Ship, Road: Truck }

const statusStyle = {
  Booked: { text: 'text-amber-600', bar: 'bg-amber-400' },
  'In Transit': { text: 'text-blue-600', bar: 'bg-blue-500' },
  Delivered: { text: 'text-emerald-600', bar: 'bg-emerald-500' },
}

function Table({ shipments, focusBatch, onSelect }) {
  return (
    <div className="flex-[2] rounded-2xl bg-white p-6 shadow-sm">
      <h2 className="mb-1 text-lg font-bold text-slate-800">My Watchlist</h2>
      <p className="mb-4 text-xs text-slate-400">Live data · click a row to focus it</p>
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="text-xs text-slate-400">
            <th className="pb-3 font-medium">Batch / Product</th>
            <th className="pb-3 font-medium">Route</th>
            <th className="pb-3 font-medium">ETA</th>
            <th className="pb-3 font-medium">Status</th>
            <th className="pb-3 font-medium">Exception</th>
          </tr>
        </thead>
        <tbody>
          {shipments.map((s) => {
            const Mode = modeIcon[s.mode] || Truck
            const style = statusStyle[s.status] || statusStyle.Booked
            return (
              <tr
                key={s.batch}
                onClick={() => onSelect(s.batch)}
                className={'cursor-pointer border-t border-slate-100 hover:bg-slate-50 ' + (s.batch === focusBatch ? 'bg-teal-50/60' : '')}
              >
                <td className="py-3 pr-3">
                  <div className="font-semibold text-slate-800">{s.batch}</div>
                  <div className="text-xs text-slate-500">{s.product}</div>
                </td>
                <td className="py-3 pr-3">
                  <div className="flex items-center gap-2">
                    <Mode size={16} className="text-slate-500" />
                    <div>
                      <div className="font-medium">{s.from} → {s.to}</div>
                      <div className="text-xs text-slate-500">{s.fromCity} → {s.toCity}</div>
                    </div>
                  </div>
                </td>
                <td className="py-3 pr-3 text-slate-600">{s.eta}</td>
                <td className="py-3 pr-3">
                  <div className={'text-xs font-semibold ' + style.text}>{s.status}</div>
                  <div className="mt-1 h-1.5 w-24 rounded-full bg-slate-100">
                    <div className={'h-1.5 rounded-full ' + style.bar} style={{ width: s.progress + '%' }} />
                  </div>
                </td>
                <td className="py-3">
                  {s.exception ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-1 text-xs font-medium text-red-600">
                      <AlertTriangle size={12} />
                      {s.exception}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs text-emerald-600">
                      <CircleCheck size={14} /> OK
                    </span>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      {shipments.length === 0 && (
        <div className="py-10 text-center text-sm text-slate-400">No shipments found for this filter.</div>
      )}
    </div>
  )
}

function ShipmentFocus({ shipment }) {
  const t = shipment.progress / 100
  const p0 = [30, 90]
  const p1 = [150, -10]
  const p2 = [270, 60]
  const x = (1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0]
  const y = (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]
  const inRange = shipment.temp >= shipment.range[0] && shipment.temp <= shipment.range[1]

  return (
    <div className="flex-1 rounded-2xl bg-white p-6 shadow-sm">
      <h2 className="mb-1 text-lg font-bold text-slate-800">Shipment in Focus</h2>
      <p className="mb-4 text-xs text-slate-400">
        {shipment.batch} · {shipment.fromCity} → {shipment.toCity} · ETA {shipment.eta}
      </p>

      <svg viewBox="0 0 300 120" className="w-full">
        <rect width="300" height="120" rx="12" fill="#f0fdfa" />
        <path d="M30 90 Q150 -10 270 60" stroke="#99f6e4" strokeWidth="3" fill="none" strokeDasharray="6 6" />
        <circle cx="30" cy="90" r="6" fill="#0d9488" />
        <circle cx="270" cy="60" r="6" fill="#94a3b8" />
        <circle cx={x} cy={y} r="9" fill="#ffffff" stroke="#0d9488" strokeWidth="3" />
        <text x="30" y="110" fontSize="10" fill="#475569">{shipment.from}</text>
        <text x="256" y="82" fontSize="10" fill="#475569">{shipment.to}</text>
      </svg>

      <div className="mt-4 flex items-center gap-3 rounded-xl bg-slate-50 p-4">
        <Thermometer className={inRange ? 'text-teal-600' : 'text-red-500'} />
        <div>
          <div className={'text-2xl font-bold ' + (inRange ? 'text-slate-800' : 'text-red-600')}>{shipment.temp}°C</div>
          <div className="text-xs text-slate-500">
            Required range {shipment.range[0]}–{shipment.range[1]}°C · {inRange ? 'within range' : 'OUT OF RANGE'}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Watchlist({ shipments, focus, onSelect }) {
  return (
    <div className="mt-6 flex gap-6">
      <Table shipments={shipments} focusBatch={focus.batch} onSelect={onSelect} />
      <ShipmentFocus shipment={focus} />
    </div>
  )
}
