import React, { useEffect, useState } from 'react'
import { Pill, Dna, AlertCircle, Activity, ArrowRight, TrendingUp, Zap } from 'lucide-react'
import StatCard from '../components/StatCard'
import ModelAccuracyBar from '../components/ModelAccuracyBar'
import { getModels, getDatasetStats } from '../api'
import { Bar } from 'react-chartjs-2'
import { Chart as ChartJS, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js'
ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend)

const DEFAULT_MODELS = [
  { name: 'MLP', accuracy: 0.78 },
  { name: 'CompGNN', accuracy: 0.82 },
  { name: 'GraphSAGE', accuracy: 0.86 },
  { name: 'GAT', accuracy: 0.91, isNew: true },
]

export default function Dashboard({ setActivePage }) {
  const [models, setModels] = useState(DEFAULT_MODELS)
  const [stats, setStats] = useState(null)

  useEffect(() => {
    getModels().then(r => setModels(r.data.models)).catch(() => {})
    getDatasetStats().then(r => setStats(r.data)).catch(() => {})
  }, [])

  const chartData = {
    labels: models.map(m => m.name),
    datasets: [
      {
        label: 'Accuracy (%)',
        data: models.map(m => Math.round((m.accuracy || 0) * 100)),
        backgroundColor: ['rgba(99,102,241,0.7)', 'rgba(14,165,233,0.7)', 'rgba(45,212,191,0.7)', 'rgba(251,191,36,0.8)'],
        borderColor: ['#6366f1', '#0ea5e9', '#2dd4bf', '#fbbf24'],
        borderWidth: 2,
        borderRadius: 8,
      },
    ],
  }

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(10,15,30,0.95)',
        borderColor: 'rgba(56,189,248,0.2)',
        borderWidth: 1,
        titleColor: '#94a3b8',
        bodyColor: '#38bdf8',
        callbacks: { label: ctx => ` ${ctx.raw}% Accuracy` }
      }
    },
    scales: {
      x: { grid: { color: 'rgba(56,189,248,0.04)' }, ticks: { color: '#475569' } },
      y: { grid: { color: 'rgba(56,189,248,0.04)' }, ticks: { color: '#475569' }, min: 60, max: 100 },
    },
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 mb-3 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-widest"
          style={{ background: 'rgba(14,165,233,0.1)', color: '#38bdf8', border: '1px solid rgba(56,189,248,0.2)' }}>
          <Activity size={11} /> GNN Research Dashboard
        </div>
        <h1 className="text-4xl font-bold text-white mb-2">
          Drug Side Effect <span className="gradient-text">Prediction System</span>
        </h1>
        <p className="text-sm" style={{ color: '#475569' }}>
          Graph Attention Network-based multi-label classification · Final Year Project
        </p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <StatCard title="Total Drugs" value={stats?.total_drugs || '750'} icon={Pill}
          subtitle="In dataset" color="#0ea5e9" />
        <StatCard title="Total Genes" value={stats?.total_genes?.toLocaleString() || '19,081'} icon={Dna}
          subtitle="Biological targets" color="#2dd4bf" />
        <StatCard title="Side Effects" value={stats?.total_side_effects || '994'} icon={AlertCircle}
          subtitle="Unique adverse effects" color="#f472b6" />
        <StatCard title="Best Accuracy" value="91%" icon={TrendingUp}
          subtitle="GAT Model" color="#fbbf24" gradient="rgba(251,191,36,0.12)" />
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-3 gap-6 mb-6">
        {/* Model Accuracy Bars */}
        <div className="col-span-2 glass-card p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-bold text-white">Model Performance</h2>
              <p className="text-xs mt-1" style={{ color: '#475569' }}>Accuracy comparison across all models</p>
            </div>
            <span className="model-badge-gat">GAT Best</span>
          </div>
          {models.map(m => (
            <ModelAccuracyBar key={m.name} name={m.name} accuracy={m.accuracy}
              isNew={m.name === 'GAT'} />
          ))}
        </div>

        {/* Quick Predict CTA */}
        <div className="flex flex-col gap-4">
          <div className="glass-card p-6 flex-1 flex flex-col justify-between"
            style={{ background: 'linear-gradient(135deg,rgba(14,165,233,0.08),rgba(45,212,191,0.04))', border: '1px solid rgba(56,189,248,0.15)' }}>
            <div>
              <div className="w-10 h-10 rounded-xl mb-4 flex items-center justify-center"
                style={{ background: 'rgba(14,165,233,0.15)' }}>
                <Pill size={20} style={{ color: '#38bdf8' }} />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Predict Side Effects</h3>
              <p className="text-xs leading-relaxed" style={{ color: '#475569' }}>
                Enter any drug name and get AI-powered side effect predictions using our trained models.
              </p>
            </div>
            <button onClick={() => setActivePage('predict')}
              className="btn-primary mt-4 w-full justify-center">
              Start Prediction <ArrowRight size={16} />
            </button>
          </div>

          <div className="glass-card p-6"
            style={{ background: 'linear-gradient(135deg,rgba(251,191,36,0.08),rgba(245,158,11,0.03))', border: '1px solid rgba(251,191,36,0.2)' }}>
            <div className="flex items-center gap-2 mb-2">
              <Zap size={16} style={{ color: '#fbbf24' }} />
              <span className="text-sm font-bold text-white">Train Models</span>
            </div>
            <p className="text-xs mb-3" style={{ color: '#78716c' }}>
              Retrain all 4 GNN models on the dataset
            </p>
            <button onClick={() => setActivePage('training')}
              className="w-full text-center text-xs font-semibold py-2 rounded-lg"
              style={{ background: 'rgba(251,191,36,0.15)', color: '#fbbf24', border: '1px solid rgba(251,191,36,0.25)' }}>
              Go to Training →
            </button>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="glass-card p-6">
        <h2 className="text-lg font-bold text-white mb-6">Accuracy Chart — All Models</h2>
        <div style={{ height: 240 }}>
          <Bar data={chartData} options={{ ...chartOptions, maintainAspectRatio: false }} />
        </div>
      </div>
    </div>
  )
}
