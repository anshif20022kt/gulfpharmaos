import {
  LayoutDashboard,
  BarChart3,
  Compass,
  FileText,
  Thermometer,
  Receipt,
  Bell,
  Settings,
  Search,
  User,
} from 'lucide-react'
import SummaryCards from './SummaryCards'

const menu = [
  { name: 'Dashboard', icon: LayoutDashboard, active: true },
  { name: 'Analytics', icon: BarChart3 },
  { name: 'Track & Trace', icon: Compass },
  { name: 'Documents', icon: FileText },
  { name: 'Cold Chain', icon: Thermometer },
  { name: 'Quotes', icon: Receipt },
  { name: 'Notifications', icon: Bell, badge: 12 },
  { name: 'Settings', icon: Settings },
]

const tabs = ['All (30)', 'Air (10)', 'Sea (15)', 'Road (5)']

export default function App() {
  return (
    <div className="flex min-h-screen bg-slate-100 text-slate-700">
      {/* Sidebar */}
      <aside className="w-64 bg-white p-4 shadow-sm">
        <div className="mb-8 px-3 text-2xl font-bold text-teal-600">
          GulfPharmaOS
        </div>
        <nav className="space-y-1">
          {menu.map((item) => (
            <div
              key={item.name}
              className={
                'flex items-center gap-3 rounded-full px-4 py-3 text-sm font-medium ' +
                (item.active
                  ? 'bg-teal-100 text-teal-700'
                  : 'text-slate-500 hover:bg-slate-100')
              }
            >
              <item.icon size={20} />
              <span className="flex-1">{item.name}</span>
              {item.badge && (
                <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs text-red-600">
                  {item.badge}
                </span>
              )}
            </div>
          ))}
        </nav>
      </aside>

      {/* Main area */}
      <main className="flex-1 p-6">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
            <p className="text-sm text-slate-400">Last updated: 5 min ago</p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex overflow-hidden rounded-lg bg-white shadow-sm">
              {tabs.map((tab, i) => (
                <button
                  key={tab}
                  className={
                    'px-4 py-2 text-sm font-medium ' +
                    (i === 0 ? 'bg-teal-600 text-white' : 'text-slate-600')
                  }
                >
                  {tab}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 shadow-sm">
              <input
                placeholder="Search batch no."
                className="w-40 text-sm outline-none"
              />
              <Search size={16} className="text-slate-400" />
            </div>
            <div className="rounded-full bg-slate-200 p-2">
              <User size={20} />
            </div>
          </div>
        </header>
       <SummaryCards />
      </main>
    </div>
  )
}
