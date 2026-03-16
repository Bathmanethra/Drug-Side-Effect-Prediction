import React from 'react'

export default function PageHeader({ title, subtitle, badge }) {
  return (
    <div className="mb-8">
      {badge && (
        <div className="inline-flex items-center gap-2 mb-3 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-widest"
          style={{ background: 'rgba(14,165,233,0.1)', color: '#38bdf8', border: '1px solid rgba(56,189,248,0.2)' }}>
          {badge}
        </div>
      )}
      <h1 className="text-3xl font-bold text-white mb-2">{title}</h1>
      {subtitle && <p className="text-sm" style={{ color: '#475569' }}>{subtitle}</p>}
    </div>
  )
}
