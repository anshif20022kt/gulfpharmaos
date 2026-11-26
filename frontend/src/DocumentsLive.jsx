import TasksCard from './TasksCard'
import { useEffect, useState } from 'react'
import { Upload, AlertTriangle, CircleCheck } from 'lucide-react'

async function readError(res) {
  try {
    const body = await res.json()
    return typeof body.detail === 'string' ? body.detail : JSON.stringify(body.detail)
  } catch {
    return 'Request failed (' + res.status + ')'
  }
}

const resultStyle = {
  match: 'text-emerald-600',
  mismatch: 'font-semibold text-red-600',
  missing: 'font-semibold text-amber-600',
}
const resultText = { match: 'Match', mismatch: 'Mismatch', missing: 'Missing' }

function Card({ title, note, children }) {
  return (
    <div className="mt-6 rounded-2xl bg-white p-6 shadow-sm">
      <h2 className="text-lg font-bold text-slate-800">{title}</h2>
      {note && <p className="mb-4 text-xs text-slate-400">{note}</p>}
      {children}
    </div>
  )
}

function FilePicker({ label, file, onPick }) {
  return (
    <label className="flex flex-1 cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-slate-300 p-6 text-center text-sm text-slate-500 hover:border-teal-500">
      <Upload size={22} />
      <span className="font-medium text-slate-700">{label}</span>
      <span>{file ? file.name : 'Click to choose a PDF or TXT file'}</span>
      <input
        type="file"
        accept=".pdf,.txt"
        className="hidden"
        onChange={(e) => onPick(e.target.files[0] || null)}
      />
    </label>
  )
}

export default function DocumentsLive() {
  const [invoice, setInvoice] = useState(null)
  const [packing, setPacking] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [current, setCurrent] = useState(null)
  const [history, setHistory] = useState([])

  async function loadHistory() {
    try {
      const res = await fetch('/api/documents/checks')
      if (res.ok) setHistory(await res.json())
    } catch {
      setError('Cannot reach the backend. Is the Backend tab running?')
    }
  }

  useEffect(() => {
    loadHistory()
  }, [])

  async function runCheck() {
    setBusy(true)
    setError('')
    try {
      const form = new FormData()
      form.append('invoice', invoice)
      form.append('packing', packing)
      const res = await fetch('/api/documents/check', { method: 'POST', body: form })
      if (!res.ok) throw new Error(await readError(res))
      setCurrent(await res.json())
      loadHistory()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function decide(decision) {
    setError('')
    const res = await fetch('/api/documents/checks/' + current.id + '/decision', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ decision }),
    })
    if (res.ok) {
      setCurrent(await res.json())
      loadHistory()
    } else {
      setError(await readError(res))
    }
  }

  return (
    <>
      <Card
        title="Upload shipment documents"
        note="Choose a commercial invoice and a packing list. Sample files are in data/sample_documents."
      >
        <div className="flex gap-4">
          <FilePicker label="Commercial invoice" file={invoice} onPick={setInvoice} />
          <FilePicker label="Packing list" file={packing} onPick={setPacking} />
        </div>
        <div className="mt-4 flex items-center gap-3">
          <button
            onClick={runCheck}
            disabled={!invoice || !packing || busy}
            className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {busy ? 'Checking...' : 'Run check'}
          </button>
          {error && <span className="text-sm text-red-600">{error}</span>}
        </div>
      </Card>

      {current && (
        <Card
          title={'Cross-document check #' + current.id}
          note={current.invoice_filename + '  vs  ' + current.packing_filename}
        >
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-xs text-slate-400">
                <th className="pb-2 font-medium">Field</th>
                <th className="pb-2 font-medium">Invoice</th>
                <th className="pb-2 font-medium">Packing list</th>
                <th className="pb-2 font-medium">Confidence</th>
                <th className="pb-2 font-medium">Result</th>
              </tr>
            </thead>
            <tbody>
              {current.rows.map((r) => (
                <tr key={r.field} className={'border-t border-slate-100 ' + (r.result === 'match' ? '' : 'bg-red-50')}>
                  <td className="py-2 font-medium">{r.label}</td>
                  <td className="py-2">{r.invoice ?? '—'}</td>
                  <td className="py-2">{r.packing ?? '—'}</td>
                  <td className="py-2">{Math.round(r.confidence * 100)}%</td>
                  <td className={'py-2 ' + resultStyle[r.result]}>{resultText[r.result]}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <h3 className="mt-6 text-sm font-bold text-slate-700">Checks against the shipment database</h3>
          <ul className="mt-2 space-y-1 text-sm">
            {current.checks.map((c) => (
              <li key={c.name} className="flex items-start gap-2">
                {c.result === 'ok' ? (
                  <CircleCheck size={16} className="mt-0.5 text-emerald-600" />
                ) : (
                  <AlertTriangle size={16} className="mt-0.5 text-red-600" />
                )}
                <span>
                  <span className="font-medium">{c.name}:</span> {c.detail}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <span className="text-sm text-slate-600">
              {current.issues === 0 ? 'No discrepancies found.' : current.issues + ' issue(s) need review.'}
            </span>
            {current.status === 'pending' && (
              <>
                <button
                  onClick={() => decide('approved')}
                  className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700"
                >
                  Approve
                </button>
                <button
                  onClick={() => decide('rejected')}
                  className="rounded-lg bg-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-300"
                >
                  Reject
                </button>
              </>
            )}
            {current.status === 'approved' && (
              <span className="text-sm font-semibold text-emerald-600">Approved by operator</span>
            )}
            {current.status === 'rejected' && (
              <span className="text-sm font-semibold text-red-600">Rejected</span>
            )}
            {current.status !== 'pending' && (
              <button onClick={() => decide('pending')} className="text-sm text-slate-500 underline">
                Undo
              </button>
            )}
          </div>
          <p className="mt-3 text-xs text-slate-400">
            The decision is saved in the database. Writing approved data to the ERP is a later step. Extraction is
            rule-based and the confidence value is a simple heuristic, not a model score.
          </p>
        </Card>
      )}

      <Card title="Recent checks" note="Click one to open it">
        {history.length === 0 ? (
          <p className="text-sm text-slate-400">No checks yet.</p>
        ) : (
          <div className="space-y-1">
            {history.map((h) => (
              <button
                key={h.id}
                onClick={() => setCurrent(h)}
                className={
                  'flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-50 ' +
                  (current && current.id === h.id ? 'bg-teal-50' : '')
                }
              >
                <span>
                  #{h.id} · {h.batch || 'no batch'} · {h.issues} issue(s) · {h.status}
                </span>
                <span className="text-xs text-slate-400">{new Date(h.created_at).toLocaleString()}</span>
              </button>
            ))}
          </div>
        )}
      </Card>
      <TasksCard />
    </>
  )
}
