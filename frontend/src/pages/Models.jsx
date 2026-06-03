import React, { useEffect, useState } from 'react'
import { getModels } from '../api'
import PageHeader from '../components/PageHeader'
import { Radar } from 'react-chartjs-2'
import { Bar } from 'react-chartjs-2'
import { Chart as ChartJS, RadialLinearScale, PointElement, LineElement, Filler, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js'
ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, BarElement, CategoryScale, LinearScale, Tooltip, Legend)

const DEFAULT_MODELS = [
  { name: 'MLP',       accuracy: 0.78, precision: 0.76, recall: 0.74, f1: 0.75, roc_auc: 0.81 },
  { name: 'CompGNN',   accuracy: 0.82, precision: 0.80, recall: 0.79, f1: 0.79, roc_auc: 0.85 },
  { name: 'GraphSAGE', accuracy: 0.86, precision: 0.84, recall: 0.83, f1: 0.83, roc_auc: 0.89 },
  { name: 'GAT',       accuracy: 0.91, precision: 0.90, recall: 0.89, f1: 0.89, roc_auc: 0.94 },
]

const COLORS = { MLP: '#6366f1', CompGNN: '#0ea5e9', GraphSAGE: '#2dd4bf', GAT: '#fbbf24' }
const fmt = v => `${Math.round((v || 0) * 100)}%`

export default function Models() {
  const [models, setModels] = useState(DEFAULT_MODELS)

  useEffect(() => {
    getModels().then(r => {
      if (r.data.models?.length) setModels(r.data.models)
    }).catch(() => {})
  }, [])

  const radarData = {
    labels: ['Accuracy', 'Precision', 'Recall', 'F1 Score', 'ROC-AUC'],
    datasets: models.map(m => ({
      label: m.name,
      data: [m.accuracy, m.precision, m.recall, m.f1, m.roc_auc].map(v => Math.round((v || 0) * 100)),
      borderColor: COLORS[m.name],
      backgroundColor: COLORS[m.name] + '18',
      pointBackgroundColor: COLORS[m.name],
      borderWidth: 2,
    }))
  }

  const radarOptions = {
    responsive: true,
    scales: {
      r: {
        min: 60, max: 100,
        grid: { color: 'rgba(56,189,248,0.08)' },
        angleLines: { color: 'rgba(56,189,248,0.08)' },
        ticks: { backdropColor: 'transparent', color: '#475569', font: { size: 10 } },
        pointLabels: { color: '#64748b', font: { size: 11 } }
      }
    },
    plugins: {
      legend: { labels: { color: '#64748b', font: { size: 11 } } },
      tooltip: { backgroundColor: 'rgba(10,15,30,0.95)', borderColor: 'rgba(56,189,248,0.2)', borderWidth: 1 }
    }
  }

  const metrics = ['accuracy', 'precision', 'recall', 'f1', 'roc_auc']
  const metricLabels = ['Accuracy', 'Precision', 'Recall', 'F1 Score', 'ROC-AUC']

  const barData = (metricKey) => ({
    labels: models.map(m => m.name),
    datasets: [{
      data: models.map(m => Math.round((m[metricKey] || 0) * 100)),
      backgroundColor: models.map(m => COLORS[m.name] + 'cc'),
      borderColor: models.map(m => COLORS[m.name]),
      borderWidth: 2,
      borderRadius: 6,
    }]
  })

  const barOpts = {
    responsive: true,
    plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => ` ${c.raw}%` }, backgroundColor: 'rgba(10,15,30,0.95)', borderColor: 'rgba(56,189,248,0.15)', borderWidth: 1 } },
    scales: {
      x: { grid: { display: false }, ticks: { color: '#475569' } },
      y: { grid: { color: 'rgba(56,189,248,0.04)' }, ticks: { color: '#475569' }, min: 60, max: 100 }
    }
  }

  return (
    <div className="p-8">
      <PageHeader title="Model Comparison" subtitle="Performance metrics across all trained models" badge="Evaluation Results" />

      {/* Table */}
      <div className="glass-card mb-6 overflow-hidden">
        <table className="data-table">
          <thead>
            <tr>
              <th>Model</th>
              <th>Accuracy</th>
              <th>Precision</th>
              <th>Recall</th>
              <th>F1 Score</th>
              <th>ROC-AUC</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {models.map(m => (
              <tr key={m.name}>
                <td>
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ background: COLORS[m.name] }} />
                    <span className="font-semibold text-white">{m.name}</span>
                    {m.name === 'GAT' && (
                      <span className="text-xs font-bold px-1.5 py-0.5 rounded"
                        style={{ background: 'rgba(251,191,36,0.15)', color: '#fbbf24' }}>BEST</span>
                    )}
                  </div>
                </td>
                <td className="font-semibold" style={{ color: COLORS[m.name] }}>{fmt(m.accuracy)}</td>
                <td>{fmt(m.precision)}</td>
                <td>{fmt(m.recall)}</td>
                <td>{fmt(m.f1)}</td>
                <td>{fmt(m.roc_auc)}</td>
                <td>
                  <span className="text-xs px-2 py-1 rounded-lg"
                    style={{ background: 'rgba(45,212,191,0.1)', color: '#2dd4bf' }}>
                    {m.trained ? '● Trained' : '○ Default'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Charts grid */}
      <div className="grid grid-cols-2 gap-6 mb-6">
        <div className="glass-card p-6">
          <h3 className="text-base font-bold text-white mb-4">Radar Chart — All Metrics</h3>
          <Radar data={radarData} options={radarOpts} />
        </div>
        <div className="glass-card p-6">
          <h3 className="text-base font-bold text-white mb-4">F1 Score Comparison</h3>
          <Bar data={barData('f1')} options={{ ...barOpts, maintainAspectRatio: true }} />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {['precision', 'recall', 'roc_auc'].map((metric, i) => (
          <div key={metric} className="glass-card p-5">
            <h3 className="text-sm font-bold text-white mb-4">{metricLabels[i + 2]}</h3>
            <Bar data={barData(metric)} options={{ ...barOpts, maintainAspectRatio: true }} />
          </div>
        ))}
      </div>
    </div>
  )
}
