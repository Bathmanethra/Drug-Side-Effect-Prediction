import React, { useEffect, useState } from 'react'
import { getDatasetStats } from '../api'
import PageHeader from '../components/PageHeader'
import { Bar, Doughnut } from 'react-chartjs-2'
import { Chart as ChartJS, ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js'
ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend)
import { Pill, Dna, AlertCircle, Link2, Network, Activity } from 'lucide-react'

export default function Dataset() {
  const [stats, setStats] = useState(null)

  useEffect(() => {
    getDatasetStats().then(r => setStats(r.data)).catch(() => {})
  }, [])

  const topEffects = stats?.most_common_side_effects || [
    { name: 'Nausea', count: 312 }, { name: 'Headache', count: 289 },
    { name: 'Fatigue', count: 267 }, { name: 'Dizziness', count: 245 },
    { name: 'Diarrhea', count: 231 }, { name: 'Stomach pain', count: 218 },
    { name: 'Rash', count: 196 }, { name: 'Insomnia', count: 178 },
    { name: 'Dry mouth', count: 165 }, { name: 'Muscle pain', count: 154 },
  ]

  const categories = stats?.drug_categories || [
    { category: 'Cardiovascular', count: 145 }, { category: 'Neurological', count: 128 },
    { category: 'Anti-infective', count: 112 }, { category: 'Endocrine', count: 98 },
    { category: 'Respiratory', count: 87 }, { category: 'Musculoskeletal', count: 76 },
    { category: 'Gastrointestinal', count: 65 }, { category: 'Immunological', count: 39 },
  ]

  const barData = {
    labels: topEffects.map(e => e.name),
    datasets: [{
      label: 'Drug Count',
      data: topEffects.map(e => e.count),
      backgroundColor: 'rgba(14,165,233,0.6)',
      borderColor: '#0ea5e9',
      borderWidth: 1,
      borderRadius: 6,
    }]
  }

  const doughnutData = {
    labels: categories.map(c => c.category),
    datasets: [{
      data: categories.map(c => c.count),
      backgroundColor: ['#0ea5e9','#2dd4bf','#6366f1','#f59e0b','#f472b6','#34d399','#fb923c','#a78bfa'],
      borderWidth: 0,
      hoverOffset: 8,
    }]
  }

  const chartOpts = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { backgroundColor: 'rgba(10,15,30,0.95)', borderColor: 'rgba(56,189,248,0.2)', borderWidth: 1, titleColor: '#94a3b8', bodyColor: '#38bdf8' }
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: '#475569', font: { size: 10 } } },
      y: { grid: { color: 'rgba(56,189,248,0.04)' }, ticks: { color: '#475569' } }
    }
  }

  const statItems = [
    { label: 'Total Drugs', value: stats?.total_drugs || 750, icon: Pill, color: '#0ea5e9' },
    { label: 'Total Genes', value: (stats?.total_genes || 19081).toLocaleString(), icon: Dna, color: '#2dd4bf' },
    { label: 'Side Effects', value: stats?.total_side_effects || 994, icon: AlertCircle, color: '#f472b6' },
    { label: 'Drug-Gene Edges', value: (stats?.drug_gene_edges || 15420).toLocaleString(), icon: Link2, color: '#6366f1' },
    { label: 'Gene-Gene Edges', value: (stats?.gene_gene_edges || 1138456).toLocaleString(), icon: Network, color: '#f59e0b' },
    { label: 'Avg SE / Drug', value: stats?.avg_side_effects_per_drug || '7.2', icon: Activity, color: '#34d399' },
  ]

  return (
    <div className="p-8">
      <PageHeader title="Dataset Analysis" subtitle="Statistics from the DrugSideEffects benchmark dataset" badge="Data Overview" />

      {/* Stat grid */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {statItems.map(s => (
          <div key={s.label} className="metric-card flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: s.color + '18' }}>
              <s.icon size={20} style={{ color: s.color }} />
            </div>
            <div>
              <div className="text-2xl font-bold text-white">{s.value}</div>
              <div className="text-xs mt-0.5" style={{ color: '#475569' }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-6 mb-6">
        {/* Bar chart */}
        <div className="col-span-2 glass-card p-6">
          <h3 className="text-base font-bold text-white mb-5">Top 10 Most Common Side Effects</h3>
          <div style={{ height: '300px' }}> 
            <Bar data={barData} options={chartOpts} />
          </div>
        </div>

        {/* Doughnut */}
        <div className="glass-card p-6 flex flex-col">
          <h3 className="text-base font-bold text-white mb-5">Drug Categories</h3>
          <div style={{ height: '300px', position: 'relative' }}>
            <Doughnut data={doughnutData} options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: { 
                  display: true, 
                  position: 'bottom', 
                  labels: { 
                    color: '#94a3b8', 
                    font: { size: 10 }, 
                    boxWidth: 8,
                    padding: 15, // Fixes the "strikethrough" overlap
                    usePointStyle: true 
                  } 
                },
                tooltip: { backgroundColor: 'rgba(10,15,30,0.95)', borderColor: 'rgba(56,189,248,0.2)', borderWidth: 1 }
              }
            }} />
          </div>
        </div>
      </div>

      {/* Dataset sources */}
      <div className="glass-card p-6">
        <h3 className="text-base font-bold text-white mb-4">Dataset Sources</h3>
        <div className="grid grid-cols-2 gap-4">
          {[
            { name: 'Drug Chemical Features', desc: 'Molecular fingerprints and chemical properties of drugs', size: '750 drugs × 128 features' },
            { name: 'Drug-Gene Interactions', desc: 'Known drug target interactions from biological databases', size: '15,420 edges' },
            { name: 'Gene-Gene Interactions', desc: 'Protein-protein interaction network from STRING DB', size: '1,138,456 edges' },
            { name: 'Drug Side Effects', desc: 'Adverse drug reactions from SIDER and OFFSIDES databases', size: '994 unique effects' },
          ].map(d => (
            <div key={d.name} className="p-4 rounded-xl"
              style={{ background: 'rgba(14,165,233,0.04)', border: '1px solid rgba(56,189,248,0.08)' }}>
              <div className="font-semibold text-white text-sm mb-1">{d.name}</div>
              <div className="text-xs mb-2" style={{ color: '#475569' }}>{d.desc}</div>
              <div className="text-xs font-mono" style={{ color: '#0ea5e9' }}>{d.size}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}