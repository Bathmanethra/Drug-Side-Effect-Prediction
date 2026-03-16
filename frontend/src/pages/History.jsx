import React, { useEffect, useState } from 'react'
import { getPredictionHistory } from '../api'
import PageHeader from '../components/PageHeader'
import { Clock, RefreshCw, Pill } from 'lucide-react'

const MODEL_COLORS = { GAT: '#fbbf24', GraphSAGE: '#2dd4bf', CompGNN: '#0ea5e9', MLP: '#6366f1' }

export default function History() {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    getPredictionHistory(30)
      .then(r => setHistory(r.data.history || []))
      .catch(() => setHistory([]))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  return (
    <div className="p-8">
      <div className="flex items-start justify-between mb-8">
        <PageHeader title="Prediction History" subtitle="Previous drug side effect queries stored in the database" badge="History Log" />
        <button onClick={load} className="btn-primary" style={{ marginTop: 40 }}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="spinner" style={{ width: 32, height: 32 }} />
        </div>
      ) : history.length === 0 ? (
        <div className="glass-card p-16 text-center">
          <Clock size={40} className="mx-auto mb-4 opacity-20" />
          <div className="text-lg font-semibold text-white mb-2">No predictions yet</div>
          <div className="text-sm" style={{ color: '#475569' }}>
            Make your first prediction on the Drug Prediction page
          </div>
        </div>
      ) : (
        <div className="glass-card overflow-hidden">
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Drug Name</th>
                <th>Model</th>
                <th>Side Effects Predicted</th>
                <th>Confidence</th>
                <th>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {history.map((h, i) => (
                <tr key={h.id}>
                  <td className="font-mono text-xs" style={{ color: '#334155' }}>{h.id}</td>
                  <td>
                    <div className="flex items-center gap-2">
                      <Pill size={13} style={{ color: '#38bdf8' }} />
                      <span className="font-semibold text-white">{h.drug_name}</span>
                    </div>
                  </td>
                  <td>
                    <span className="text-xs font-bold px-2 py-1 rounded-lg"
                      style={{ background: (MODEL_COLORS[h.model_name] || '#0ea5e9') + '18',
                               color: MODEL_COLORS[h.model_name] || '#0ea5e9' }}>
                      {h.model_name}
                    </span>
                  </td>
                  <td>
                    <div className="flex flex-wrap gap-1 max-w-xs">
                      {(h.side_effects || []).slice(0, 4).map((e, j) => (
                        <span key={j} className="text-xs px-2 py-0.5 rounded-full"
                          style={{ background: 'rgba(14,165,233,0.08)', color: '#7dd3fc', border: '1px solid rgba(56,189,248,0.15)' }}>
                          {e}
                        </span>
                      ))}
                      {(h.side_effects || []).length > 4 && (
                        <span className="text-xs" style={{ color: '#334155' }}>
                          +{h.side_effects.length - 4} more
                        </span>
                      )}
                    </div>
                  </td>
                  <td>
                    <span className="font-mono text-sm font-bold" style={{ color: '#2dd4bf' }}>
                      {h.confidence ? Math.round(h.confidence * 100) + '%' : '—'}
                    </span>
                  </td>
                  <td className="text-xs font-mono" style={{ color: '#334155' }}>
                    {h.created_at ? new Date(h.created_at).toLocaleString() : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
