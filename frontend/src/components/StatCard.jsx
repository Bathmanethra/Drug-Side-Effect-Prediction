import React from 'react'

export default function StatCard({ title, value, subtitle, icon: Icon, color = '#0ea5e9', gradient }) {
  return (
    <div className="metric-card">
      <div className="flex items-start justify-between mb-4">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: gradient || `rgba(14,165,233,0.1)` }}>
          <Icon size={20} style={{ color }} />
        </div>
      </div>
      <div className="text-2xl font-bold text-white mb-1">{value}</div>
      <div className="text-sm font-medium mb-1" style={{ color: '#94a3b8' }}>{title}</div>
      {subtitle && <div className="text-xs" style={{ color: '#475569' }}>{subtitle}</div>}
    </div>
  )
}
