import React from 'react'

const MODEL_COLORS = {
  MLP: { bar: '#6366f1', bg: 'rgba(99,102,241,0.1)', border: 'rgba(99,102,241,0.3)' },
  CompGNN: { bar: '#0ea5e9', bg: 'rgba(14,165,233,0.1)', border: 'rgba(14,165,233,0.3)' },
  GraphSAGE: { bar: '#2dd4bf', bg: 'rgba(45,212,191,0.1)', border: 'rgba(45,212,191,0.3)' },
  GAT: { bar: '#fbbf24', bg: 'rgba(251,191,36,0.1)', border: 'rgba(251,191,36,0.35)' },
}

export default function ModelAccuracyBar({ name, accuracy, isNew }) {
  const pct = Math.round((accuracy || 0) * 100)
  const colors = MODEL_COLORS[name] || MODEL_COLORS.MLP

  return (
    <div className="flex items-center gap-4 py-3"
      style={{ borderBottom: '1px solid rgba(56,189,248,0.06)' }}>
      <div className="w-28 flex items-center gap-2 flex-shrink-0">
        <span className="text-sm font-semibold" style={{ color: colors.bar }}>{name}</span>
        {isNew && (
          <span className="text-xs font-bold px-1.5 py-0.5 rounded"
            style={{ background: 'rgba(251,191,36,0.15)', color: '#fbbf24', border: '1px solid rgba(251,191,36,0.3)' }}>
            BEST
          </span>
        )}
      </div>
      <div className="flex-1 h-2 rounded-full" style={{ background: 'rgba(255,255,255,0.05)' }}>
        <div className="h-full rounded-full transition-all duration-1000"
          style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${colors.bar}cc, ${colors.bar})` }} />
      </div>
      <div className="w-12 text-right text-sm font-bold" style={{ color: colors.bar }}>
        {pct}%
      </div>
    </div>
  )
}
