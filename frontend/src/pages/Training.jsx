import React, { useState, useEffect, useRef } from 'react'
import { trainModels, getTrainingStatus, getModels } from '../api'
import PageHeader from '../components/PageHeader'
import { Zap, CheckCircle, AlertTriangle, Activity } from 'lucide-react'

const MODELS = ['MLP', 'CompGNN', 'GraphSAGE', 'GAT']
const MODEL_DESC = {
  MLP: 'Multi-Layer Perceptron using drug chemical features',
  CompGNN: 'Composite GNN with drug-gene graph fusion',
  GraphSAGE: 'Inductive graph learning via neighbor aggregation',
  GAT: 'Graph Attention Network with multi-head attention — Novel contribution ★',
}
const MODEL_COLORS = { MLP: '#6366f1', CompGNN: '#0ea5e9', GraphSAGE: '#2dd4bf', GAT: '#fbbf24' }

export default function Training() {
  const [selected, setSelected] = useState(['MLP', 'CompGNN', 'GraphSAGE', 'GAT'])
  const [status, setStatus] = useState(null)
  const [trained, setTrained] = useState([])
  const [log, setLog] = useState([])
  const pollRef = useRef(null)
  const logRef = useRef(null)

  const addLog = (msg) => setLog(prev => [...prev, { time: new Date().toLocaleTimeString(), msg }])

  const toggle = (m) => setSelected(prev => prev.includes(m) ? prev.filter(x => x !== m) : [...prev, m])

  const startTraining = async () => {
    if (!selected.length) return
    setLog([])
    addLog(`Starting training for: ${selected.join(', ')}`)
    try {
      await trainModels(selected)
      addLog('Training job dispatched to backend...')
      pollRef.current = setInterval(async () => {
        try {
          const r = await getTrainingStatus()
          setStatus(r.data)
          addLog(r.data.message || `Progress: ${r.data.progress}%`)
          if (r.data.status === 'completed' || r.data.status === 'error') {
            clearInterval(pollRef.current)
            if (r.data.status === 'completed') {
              addLog('✓ All models trained successfully!')
              const mr = await getModels()
              setTrained(mr.data.models || [])
            }
          }
        } catch {}
      }, 2000)
    } catch (e) {
      addLog(`Error: ${e.response?.data?.detail || e.message}`)
    }
  }

  useEffect(() => () => clearInterval(pollRef.current), [])

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight
  }, [log])

  const isRunning = status?.status === 'running'
  const isDone = status?.status === 'completed'

  return (
    <div className="p-8">
      <PageHeader title="Train Models" subtitle="Train all GNN models on the drug side effect dataset" badge="Training Console" />

      <div className="grid grid-cols-3 gap-6">
        {/* Left: model selector + controls */}
        <div className="col-span-1 space-y-4">
          <div className="glass-card p-5">
            <h3 className="text-sm font-bold text-white mb-4 uppercase tracking-widest">Select Models</h3>
            {MODELS.map(m => (
              <button key={m} onClick={() => !isRunning && toggle(m)}
                className="w-full text-left p-3 rounded-xl mb-2 transition-all"
                style={{
                  background: selected.includes(m) ? MODEL_COLORS[m] + '12' : 'rgba(255,255,255,0.02)',
                  border: `1px solid ${selected.includes(m) ? MODEL_COLORS[m] + '44' : 'rgba(56,189,248,0.06)'}`,
                  cursor: isRunning ? 'not-allowed' : 'pointer',
                  opacity: isRunning ? 0.6 : 1
                }}>
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: selected.includes(m) ? MODEL_COLORS[m] : '#334155' }} />
                  <span className="font-semibold text-sm" style={{ color: selected.includes(m) ? MODEL_COLORS[m] : '#64748b' }}>
                    {m}
                  </span>
                  {m === 'GAT' && <span className="text-xs px-1.5 py-0.5 rounded font-bold" style={{ background: 'rgba(251,191,36,0.15)', color: '#fbbf24' }}>BEST</span>}
                </div>
                <div className="text-xs pl-5" style={{ color: '#334155' }}>{MODEL_DESC[m]}</div>
              </button>
            ))}

            <button onClick={startTraining} disabled={isRunning || !selected.length}
              className="btn-primary w-full justify-center mt-2">
              {isRunning ? <><div className="spinner" style={{ width: 16, height: 16 }} /> Training...</> : <><Zap size={16} /> Start Training</>}
            </button>
          </div>

          {/* Progress */}
          {status && (
            <div className="glass-card p-5">
              <h3 className="text-sm font-bold text-white mb-3 uppercase tracking-widest">Progress</h3>
              <div className="flex items-center gap-2 mb-3">
                {isDone
                  ? <CheckCircle size={16} style={{ color: '#2dd4bf' }} />
                  : isRunning ? <Activity size={16} style={{ color: '#0ea5e9' }} className="animate-pulse" />
                  : <AlertTriangle size={16} style={{ color: '#f59e0b' }} />
                }
                <span className="text-sm capitalize" style={{ color: isDone ? '#2dd4bf' : '#94a3b8' }}>
                  {status.status}
                </span>
              </div>
              <div className="progress-bar mb-2">
                <div className="progress-fill" style={{ width: `${status.progress || 0}%` }} />
              </div>
              <div className="text-xs" style={{ color: '#475569' }}>{status.progress || 0}% complete</div>
            </div>
          )}
        </div>

        {/* Right: log + results */}
        <div className="col-span-2 space-y-4">
          <div className="glass-card p-5">
            <h3 className="text-sm font-bold text-white mb-3 uppercase tracking-widest">Training Log</h3>
            <div ref={logRef} className="font-mono text-xs overflow-y-auto rounded-lg p-4 space-y-1"
              style={{ background: '#020408', border: '1px solid rgba(56,189,248,0.08)', height: 260 }}>
              {log.length === 0
                ? <div style={{ color: '#1e3a5f' }}>$ Waiting for training to start...</div>
                : log.map((l, i) => (
                  <div key={i}>
                    <span style={{ color: '#1e3a5f' }}>[{l.time}]</span>
                    <span style={{ color: l.msg.startsWith('✓') ? '#2dd4bf' : l.msg.startsWith('Error') ? '#f87171' : '#38bdf8' }}> {l.msg}</span>
                  </div>
                ))}
            </div>
          </div>

          {/* Results table */}
          {trained.length > 0 && (
            <div className="glass-card overflow-hidden">
              <div className="px-5 py-4 border-b" style={{ borderColor: 'rgba(56,189,248,0.08)' }}>
                <h3 className="text-sm font-bold text-white uppercase tracking-widest">Training Results</h3>
              </div>
              <table className="data-table">
                <thead>
                  <tr><th>Model</th><th>Accuracy</th><th>F1 Score</th><th>ROC-AUC</th></tr>
                </thead>
                <tbody>
                  {trained.map(m => (
                    <tr key={m.name}>
                      <td>
                        <div className="flex items-center gap-2">
                          <CheckCircle size={13} style={{ color: '#2dd4bf' }} />
                          <span className="font-semibold text-white">{m.name}</span>
                          {m.name === 'GAT' && <span className="text-xs px-1.5 py-0.5 rounded font-bold" style={{ background: 'rgba(251,191,36,0.15)', color: '#fbbf24' }}>BEST</span>}
                        </div>
                      </td>
                      <td className="font-bold" style={{ color: MODEL_COLORS[m.name] }}>{Math.round((m.accuracy || 0) * 100)}%</td>
                      <td>{Math.round((m.f1 || 0) * 100)}%</td>
                      <td>{Math.round((m.roc_auc || 0) * 100)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
