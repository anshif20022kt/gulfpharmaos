import { Package, AlertTriangle, ChevronRight } from 'lucide-react'

const shipmentStats = [
  { label: 'Booked', value: 10 },
  { label: 'In Transit', value: 10 },
  { label: 'Received', value: 8 },
  { label: 'Delivered', value: 2 },
]

const exceptionStats = [
  { label: 'Delay Risk', value: 5 },
  { label: 'Temperature Breach', value: 3 },
  { label: 'Expiry Risk', value: 2 },
  { label: 'Missing Documents', value: 2 },
]

function StatCard({ icon: Icon, iconStyle, total, title, rows }) {
  return (
    <div className="flex flex-1 items-center gap-6 rounded-2xl bg-white p-6 shadow-sm">
      <div className="flex items-center gap-4">
        <div className={'rounded-full p-4 ' + iconStyle}>
          <Icon size={28} />
        </div>
        <div>
          <div className="text-3xl font-bold text-slate-800">{total}</div>
          <div className="text-sm text-slate-500">{title}</div>
        </div>
      </div>

      <div className="flex-1 divide-y divide-slate-100">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-center justify-between py-2 text-sm"
          >
            <span className="text-slate-600">{row.label}</span>
            <span className="flex items-center gap-1 font-semibold text-slate-800">
              {row.value}
              <ChevronRight size={14} className="text-slate-400" />
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function SummaryCards() {
  return (
    <div className="mt-6 flex gap-6">
      <StatCard
        icon={Package}
        iconStyle="bg-teal-50 text-teal-600"
        total={30}
        title="Total Shipments"
        rows={shipmentStats}
      />
      <StatCard
        icon={AlertTriangle}
        iconStyle="bg-red-50 text-red-500"
        total={12}
        title="Shipments with Exceptions"
        rows={exceptionStats}
      />
    </div>
  )
}
