import React, { useState } from 'react'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import Predict from './pages/Predict'
import Models from './pages/Models'
import Dataset from './pages/Dataset'
import History from './pages/History'
import Training from './pages/Training'

export default function App() {
  const [activePage, setActivePage] = useState('dashboard')

  const pages = {
    dashboard: <Dashboard setActivePage={setActivePage} />,
    predict: <Predict />,
    models: <Models />,
    dataset: <Dataset />,
    history: <History />,
    training: <Training />,
  }

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: '#030712' }}>
      {/* Animated background grid */}
      <div className="fixed inset-0 bg-grid opacity-60 pointer-events-none z-0" />

      {/* Decorative glows */}
      <div className="fixed top-0 left-1/4 w-96 h-96 rounded-full pointer-events-none z-0"
        style={{ background: 'radial-gradient(circle, rgba(14,165,233,0.06) 0%, transparent 70%)' }} />
      <div className="fixed bottom-0 right-1/4 w-80 h-80 rounded-full pointer-events-none z-0"
        style={{ background: 'radial-gradient(circle, rgba(45,212,191,0.05) 0%, transparent 70%)' }} />

      <Sidebar activePage={activePage} setActivePage={setActivePage} />

      <main className="flex-1 overflow-y-auto relative z-10">
        <div className="min-h-full">
          {pages[activePage]}
        </div>
      </main>
    </div>
  )
}
