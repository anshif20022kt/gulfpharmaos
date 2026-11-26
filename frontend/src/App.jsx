import DocumentsLive from './DocumentsLive'
import { useState } from 'react'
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
  Activity,
} from 'lucide-react'
import SummaryCards from './SummaryCards'
import Charts from './Charts'
import Watchlist from './Watchlist'
import MLPrediction from './MLPrediction'
import MLInsights from './MLInsights'
import { matchesFilter } from './filters'
import usePersistentState from './usePersistentState'
import { shipments, initialNotifications, dataSource } from './data'
import {
  DocumentsPage,
  ColdChainPage,
  TrackPage,
  QuotesPage,
  NotificationsPage,
  SettingsPage,
} from './Pages'

const menu = [
  { name: 'Dashboard', icon: LayoutDashboard },
  { name: 'Analytics', icon: BarChart3 },
  { name: 'ML Predictions', icon: Activity },
  { name: 'Track & Trace', icon: Compass },
  { name: 'Documents', icon: FileText },
  { name: 'Cold Chain', icon: Thermometer },
  { name: 'Quotes', icon: Receipt },
  { name: 'Notifications', icon: Bell },
  { name: 'Settings', icon: Settings },
]

const modes = ['All', 'Air', 'Sea', 'Road']

export default function App() {
  const [page, setPage] = useState('Dashboard')
  const [mode, setMode] = useState('All')
  const [query, setQuery] = useState('')
  const [notifications, setNotifications] = useState(initialNotifications)
  const [focusBatch, setFocusBatch] = useState(shipments[0].batch)
  const [filter, setFilter] = useState(null)

  function selectFilter(key) {
    setFilter(key)
    setTimeout(() => document.getElementById('watchlist')?.scrollIntoView({ behavior: 'smooth' }), 50)
  }
  const [emailAlerts, setEmailAlerts] = usePersistentState('emailAlerts', true)
  const [breachAlerts, setBreachAlerts] = usePersistentState('breachAlerts', true)

  const unread = notifications.filter((n) => !n.read && (breachAlerts || !/temperature|breach/i.test(n.text))).length

  const visible = shipments.filter((s) => {
    const modeOk = mode === 'All' || s.mode === mode
    const q = query.trim().toLowerCase()
    const searchOk = q === '' || s.batch.toLowerCase().includes(q) || s.product.toLowerCase().includes(q)
    return modeOk && searchOk && matchesFilter(s, filter)
  })
  const focus = shipments.find((s) => s.batch === focusBatch) || shipments[0]

  const sourceText = dataSource === 'database' ? 'Shipment data from the GulfPharmaOS database' : 'Demo mode · sample data'
  const pageNotes = {
    Dashboard: sourceText,
    Analytics: 'Shipment charts and ML insights · ML data is synthetic',
    'ML Predictions': 'Experimental delay model · Trained on synthetic data',
    'Track & Trace': sourceText,
    Documents: 'Shipment document checks',
    'Cold Chain': sourceText,
    Quotes: 'Illustrative rates only',
    Notifications: 'Shipment alerts and document checks',
    Settings: 'Preferences saved in this browser',
  }

  const count = (m) => (m === 'All' ? shipments.length : shipments.filter((s) => s.mode === m).length)

  return (
    <div className="flex min-h-screen bg-slate-100 text-slate-700">
      <aside className="w-64 shrink-0 bg-white p-4 shadow-sm">
        <div className="mb-8 px-3 text-2xl font-bold text-teal-600">GulfPharmaOS</div>
        <nav className="space-y-1">
          {menu.map((item) => (
            <button
              key={item.name}
              onClick={() => setPage(item.name)}
              className={
                'flex w-full items-center gap-3 rounded-full px-4 py-3 text-left text-sm font-medium ' +
                (page === item.name ? 'bg-teal-100 text-teal-700' : 'text-slate-500 hover:bg-slate-100')
              }
            >
              <item.icon size={20} />
              <span className="flex-1">{item.name}</span>
              {item.name === 'Notifications' && unread > 0 && (
                <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs text-red-600">{unread}</span>
              )}
            </button>
          ))}
        </nav>
      </aside>

      <main className="min-w-0 flex-1 p-6">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">{page}</h1>
            <p className="text-sm text-slate-400">{pageNotes[page]}</p>
          </div>
          {page === 'Dashboard' && (
            <div className="flex items-center gap-2">
              <div className="flex overflow-hidden rounded-lg bg-white shadow-sm">
                {modes.map((m) => (
                  <button
                    key={m}
                    onClick={() => setMode(m)}
                    className={'px-4 py-2 text-sm font-medium ' + (mode === m ? 'bg-teal-600 text-white' : 'text-slate-600 hover:bg-slate-50')}
                  >
                    {m} ({count(m)})
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 shadow-sm">
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search batch or product"
                  className="w-44 text-sm outline-none"
                />
                <Search size={16} className="text-slate-400" />
              </div>
              <div className="rounded-full bg-slate-200 p-2">
                <User size={20} />
              </div>
            </div>
          )}
        </header>

        {page === 'Dashboard' && (
          <>
            <SummaryCards onSelect={selectFilter} active={filter} />
            <Charts />
            <div id="watchlist">
              {filter && (
                <div className="mt-6 flex items-center justify-between rounded-xl bg-teal-50 px-4 py-3 text-sm text-teal-800">
                  <span>Showing: <strong>{filter}</strong> ({visible.length} shipment{visible.length === 1 ? '' : 's'})</span>
                  <button onClick={() => setFilter(null)} className="font-semibold underline">Clear</button>
                </div>
              )}
              <Watchlist shipments={visible} focus={focus} onSelect={setFocusBatch} />
            </div>
          </>
        )}
        {page === 'Analytics' && (
          <>
            <Charts />
            <MLInsights />
          </>
        )}
        {page === 'ML Predictions' && <MLPrediction />}
        {page === 'Track & Trace' && <TrackPage />}
        {page === 'Documents' && <DocumentsLive />}
        {page === 'Cold Chain' && <ColdChainPage onOpenML={() => setPage('ML Predictions')} />}
        {page === 'Quotes' && <QuotesPage />}
        {page === 'Notifications' && (
          <NotificationsPage notifications={notifications} setNotifications={setNotifications} hideBreach={!breachAlerts} />
        )}
        {page === 'Settings' && (
          <SettingsPage
            emailAlerts={emailAlerts}
            setEmailAlerts={setEmailAlerts}
            breachAlerts={breachAlerts}
            setBreachAlerts={setBreachAlerts}
          />
        )}
      </main>
    </div>
  )
}
