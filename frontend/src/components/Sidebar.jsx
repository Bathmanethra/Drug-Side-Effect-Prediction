import React from 'react'
import { LayoutDashboard, Pill, BrainCircuit, Database, History, Zap, ChevronRight, Atom, Activity } from 'lucide-react'

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'predict', label: 'Drug Prediction', icon: Pill },
  { id: 'models', label: 'Model Comparison', icon: BrainCircuit },
  { id: 'dataset', label: 'Dataset Analysis', icon: Database },
  { id: 'history', label: 'Prediction History', icon: History },
  { id: 'training', label: 'Train Models', icon: Zap },
]

export default function Sidebar({ activePage, setActivePage }) {
  return (
    <aside className="w-64 flex-shrink-0 flex flex-col relative z-10"
      style={{ background: 'rgba(10,15,30,0.97)', borderRight: '1px solid rgba(56,189,248,0.08)' }}>

      {/* Logo */}
      <div className="p-6 border-b" style={{ borderColor: 'rgba(56,189,248,0.08)' }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #0ea5e9, #2dd4bf)' }}>
            <Atom size={22} color="white" />
          </div>
          <div>
            <div className="font-bold text-white text-sm leading-tight">NeuroDrug AI</div>
            <div className="text-xs mt-0.5" style={{ color: '#334155' }}>Side Effect Predictor</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-4 space-y-1">
        <div className="text-xs font-semibold mb-4 px-2 uppercase tracking-widest" style={{ color: '#1e3a5f' }}>
          Menu
        </div>
        {navItems.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setActivePage(id)}
            className={`nav-item w-full text-left ${activePage === id ? 'active' : ''}`}>
            <Icon size={17} />
            <span className="flex-1">{label}</span>
            {activePage === id && <ChevronRight size={14} className="opacity-50" />}
          </button>
        ))}
      </nav>

      {/* GAT New Model highlight */}
      <div className="p-4">
        <div className="rounded-xl p-4 relative overflow-hidden"
          style={{ background: 'linear-gradient(135deg,rgba(251,191,36,0.1),rgba(245,158,11,0.04))', border: '1px solid rgba(251,191,36,0.25)' }}>
          <div className="flex items-center gap-2 mb-2">
            <Activity size={13} style={{ color: '#fbbf24' }} />
            <span className="text-xs font-bold uppercase tracking-widest" style={{ color: '#fbbf24' }}>New Model</span>
          </div>
          <div className="text-sm font-semibold text-white mb-1">Graph Attention Network</div>
          <div className="text-xs" style={{ color: '#78716c' }}>91% accuracy · Multi-head attention</div>
        </div>
      </div>

      <div className="px-6 pb-4 text-center text-xs" style={{ color: '#1e3a5f' }}>
        Final Year Project · 2024
      </div>
    </aside>
  )
}
