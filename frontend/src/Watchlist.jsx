import { AlertTriangle, Plane, Truck, Ship, Thermometer, CircleCheck } from 'lucide-react'

const modeIcon = { Air: Plane, Sea: Ship, Road: Truck }

const statusStyle = {
  Booked: { text: 'text-amber-600', bar: 'bg-amber-400' },
  'In Transit': { text: 'text-blue-600', bar: 'bg-blue-500' },
  Delivered: { text: 'text-emerald-600', bar: 'bg-emerald-500' },
}

const shipments = [
  { batch: 'GP-24118', product: 'Insulin (2-8°C)', mode: 'Air', from: 'BOM', fromCity: 'Mumbai', to: 'DXB', toCity: 'Dubai', eta: '28/11/2026', status: 'In Transit', progress: 70, exception: null },
  { batch: 'GP-24107', product: 'Vaccines (2-8°C)', mode: 'Sea', from: 'ANR', fromCity: 'Antwerp', to: 'AUH', toCity: 'Abu Dhabi', eta: '02/12/2026', status: 'Booked', progress: 15, exception: 'Delay risk' },
  { batch: 'GP-24093', product: 'Biologics (2-8°C)', mode: 'Air', from: 'FRA', fromCity: 'Frankfurt', to: 'DXB', toCity: 'Dubai', eta: '26/11/2026', status: 'In Transit', progress: 85, exception: 'Temperature breach' },
  { batch: 'GP-24081', product: 'Antibiotics (15-25°C)', mode: 'Road', from: 'DXB', fromCity: 'Dubai', to: 'RUH', toCity: 'Riyadh', eta: '27/11/2026', status: 'In Transit', progress: 55, exception: 'Missing documents' },
  { batch: 'GP-24066', product: 'Oncology drugs (2-8°C)', mode: 'Air', from: 'ZRH', fromCity: 'Zurich', to: 'DXB', toCity: 'Dubai', eta: '24/11/2026', status: 'Delivered', progress: 100, exception: null },
]

function Table() {
  return (
    <div className="flex-[2] rounded-2xl bg-white p-6 shadow-sm">
      <h2 className="mb-1 text-lg font-bold text-slate-800">My Watchlist</h2>
      <p className="mb-4 text-xs text-slate-400">Sample data</p>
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
          {shipments.map((s, i) => {
            const Mode = modeIcon[s.mode]
            const style = statusStyle[s.status]
            return (
              <tr key={s.batch} className={'border-t border-slate-100 ' + (i === 0 ? 'bg-teal-50/50' : '')}>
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
    </div>
  )
}

function ShipmentFocus() {
  return (
    <div className="flex-1 rounded-2xl bg-white p-6 shadow-sm">
      <h2 className="mb-1 text-lg font-bold text-slate-800">Shipment in Focus</h2>
      <p className="mb-4 text-xs text-slate-400">GP-24118 · Mumbai → Dubai · ETA in 3 days</p>

      <svg viewBox="0 0 300 120" className="w-full">
        <rect width="300" height="120" rx="12" fill="#f0fdfa" />
        <path d="M30 90 C 90 20, 190 20, 270 60" stroke="#99f6e4" strokeWidth="3" fill="none" strokeDasharray="6 6" />
        <path d="M30 90 C 70 40, 130 25, 190 35" stroke="#0d9488" strokeWidth="3" fill="none" />
        <circle cx="30" cy="90" r="6" fill="#0d9488" />
        <circle cx="270" cy="60" r="6" fill="#94a3b8" />
        <circle cx="190" cy="35" r="9" fill="#ffffff" stroke="#0d9488" strokeWidth="3" />
        <text x="30" y="110" fontSize="10" fill="#475569">BOM</text>
        <text x="262" y="82" fontSize="10" fill="#475569">DXB</text>
      </svg>

      <div className="mt-4 flex items-center gap-3 rounded-xl bg-slate-50 p-4">
        <Thermometer className="text-teal-600" />
        <div>
          <div className="text-2xl font-bold text-slate-800">4.2°C</div>
          <div className="text-xs text-slate-500">Required range 2–8°C · within range</div>
        </div>
      </div>
    </div>
  )
}

export default function Watchlist() {
  return (
    <div className="mt-6 flex gap-6">
      <Table />
      <ShipmentFocus />
    </div>
  )
}
