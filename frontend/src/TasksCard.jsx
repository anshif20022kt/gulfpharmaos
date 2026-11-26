import { useEffect, useState } from 'react'
import { CircleCheck } from 'lucide-react'

export default function TasksCard() {
  const [tasks, setTasks] = useState([])
  const [error, setError] = useState('')

  async function load() {
    try {
      const res = await fetch('/api/tasks')
      if (res.ok) {
        setTasks(await res.json())
        setError('')
      }
    } catch {
      setError('Cannot reach the backend. Is the Backend tab running?')
    }
  }

  useEffect(() => {
    load()
    const timer = setInterval(load, 3000)
    return () => clearInterval(timer)
  }, [])

  async function setStatus(id, status) {
    await fetch('/api/tasks/' + id + '/status', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    load()
  }

  const open = tasks.filter((t) => t.status === 'open')
  const done = tasks.filter((t) => t.status === 'done')

  return (
    <div className="mt-6 rounded-2xl bg-white p-6 shadow-sm">
      <h2 className="text-lg font-bold text-slate-800">Operations tasks</h2>
      <p className="mb-4 text-xs text-slate-400">
        Created automatically when a document check finds issues. {open.length} open, {done.length} done.
      </p>
      {error && <p className="mb-2 text-sm text-red-600">{error}</p>}
      {tasks.length === 0 && <p className="text-sm text-slate-400">No tasks yet. Run a check that finds a mismatch.</p>}
      <div className="space-y-2">
        {open.map((t) => (
          <div key={t.id} className="flex items-center justify-between gap-4 rounded-lg border-l-4 border-red-400 bg-slate-50 p-3 text-sm">
            <div>
              <div className="font-medium text-slate-800">{t.title}</div>
              <div className="text-xs text-slate-400">
                Priority {t.priority} · from document check #{t.source_id} · {new Date(t.created_at).toLocaleString()}
              </div>
            </div>
            <button
              onClick={() => setStatus(t.id, 'done')}
              className="shrink-0 rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-teal-700"
            >
              Mark done
            </button>
          </div>
        ))}
        {done.map((t) => (
          <div key={t.id} className="flex items-center justify-between gap-4 rounded-lg p-3 text-sm text-slate-400">
            <div className="flex items-center gap-2">
              <CircleCheck size={16} className="text-emerald-500" />
              <span className="line-through">{t.title}</span>
            </div>
            <button onClick={() => setStatus(t.id, 'open')} className="shrink-0 text-xs underline">
              Reopen
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
