import { Package, AlertTriangle, ChevronRight } from 'lucide-react'
import { shipments } from './data'

const count = (fn) => shipments.filter(fn).length

function StatCard({ icon: Icon, iconStyle, total, title, rows, onSelect, active }) {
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
          <button type="button" key={row.label} onClick={() => onSelect && onSelect(row.label)} className={'flex w-full items-center justify-between py-2 text-left text-sm hover:bg-slate-50 ' + (active === row.label ? 'font-bold text-teal-700' : '')}>
            <span className="text-slate-600">{row.label}</span>
            <span className="flex items-center gap-1 font-semibold text-slate-800">
              {row.value}
              <ChevronRight size={14} className="text-slate-400" />
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}

export default function SummaryCards({ onSelect, active }) {
  const shipmentStats = [
    { label: 'Booked', value: count((s) => s.status === 'Booked') },
    { label: 'In Transit', value: count((s) => s.status === 'In Transit') },
    { label: 'Delivered', value: count((s) => s.status === 'Delivered') },
    { label: 'Out of temperature range', value: count((s) => s.temp < s.range[0] || s.temp > s.range[1]) },
  ]

  const exceptionStats = ['Delay risk', 'Temperature breach', 'Expiry risk', 'Missing documents'].map((label) => ({
    label,
    value: count((s) => s.exception === label),
  }))

  return (
    <div className="mt-6 flex gap-6">
      <StatCard
        icon={Package}
        iconStyle="bg-teal-50 text-teal-600"
        total={shipments.length}
        title="Total Shipments"
        rows={shipmentStats}
        onSelect={onSelect}
        active={active}
      />
      <StatCard
        icon={AlertTriangle}
        iconStyle="bg-red-50 text-red-500"
        total={count((s) => s.exception)}
        title="Shipments with Exceptions"
        rows={exceptionStats}
        onSelect={onSelect}
        active={active}
      />
    </div>
  )
}
