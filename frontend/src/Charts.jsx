import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts'

const monthlyVolumes = [
  { month: 'Jan', volume: 52 },
  { month: 'Feb', volume: 31 },
  { month: 'Mar', volume: 57 },
  { month: 'Apr', volume: 36 },
  { month: 'May', volume: 23 },
  { month: 'Jun', volume: 42 },
  { month: 'Jul', volume: 15 },
  { month: 'Aug', volume: 34 },
  { month: 'Sep', volume: 63 },
  { month: 'Oct', volume: 56 },
]

const destinations = [
  { name: 'Dubai', value: 38, color: '#0d9488' },
  { name: 'Abu Dhabi', value: 24, color: '#14b8a6' },
  { name: 'Riyadh', value: 12, color: '#3b82f6' },
  { name: 'Doha', value: 10, color: '#60a5fa' },
  { name: 'Muscat', value: 8, color: '#93c5fd' },
  { name: 'Kuwait City', value: 6, color: '#bfdbfe' },
  { name: 'Manama', value: 2, color: '#e2e8f0' },
]

function VolumeChart() {
  return (
    <div className="flex-[2] rounded-2xl bg-white p-6 shadow-sm">
      <h2 className="mb-1 text-lg font-bold text-slate-800">Monthly Volumes</h2>
      <p className="mb-4 text-xs text-slate-400">Shipments per month (sample data)</p>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={monthlyVolumes}>
            <defs>
              <linearGradient id="volumeFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#14b8a6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis dataKey="month" tickLine={false} axisLine={false} />
            <YAxis tickLine={false} axisLine={false} />
            <Tooltip />
            <Area
              type="monotone"
              dataKey="volume"
              stroke="#0d9488"
              strokeWidth={3}
              fill="url(#volumeFill)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

function DestinationsChart() {
  return (
    <div className="flex-1 rounded-2xl bg-white p-6 shadow-sm">
      <h2 className="mb-1 text-lg font-bold text-slate-800">Top Destinations</h2>
      <p className="mb-4 text-xs text-slate-400">Share of shipments (sample data)</p>
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={destinations}
              dataKey="value"
              nameKey="name"
              innerRadius={50}
              outerRadius={80}
              paddingAngle={2}
            >
              {destinations.map((d) => (
                <Cell key={d.name} fill={d.color} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-slate-600">
        {destinations.map((d) => (
          <div key={d.name} className="flex items-center gap-2">
            <span
              className="inline-block h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: d.color }}
            />
            {d.name} ({d.value}%)
          </div>
        ))}
      </div>
    </div>
  )
}

export default function Charts() {
  return (
    <div className="mt-6 flex gap-6">
      <VolumeChart />
      <DestinationsChart />
    </div>
  )
}
