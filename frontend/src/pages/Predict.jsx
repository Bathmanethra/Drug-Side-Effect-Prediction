import React, { useState, useEffect } from 'react'
import { Search, Pill, AlertTriangle, CheckCircle, ChevronDown, Zap } from 'lucide-react'
import { predictSideEffects, getDrugs } from '../api'
import PageHeader from '../components/PageHeader'

const MODELS = ['GAT', 'GraphSAGE', 'CompGNN', 'MLP']
const MODEL_COLORS = {
  GAT: '#fbbf24', GraphSAGE: '#2dd4bf', CompGNN: '#0ea5e9', MLP: '#6366f1'
}

export default function Predict() {
  const [drugName, setDrugName] = useState('')
  const [selectedModel, setSelectedModel] = useState('GAT')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [allDrugs, setAllDrugs] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)

  useEffect(() => {
    getDrugs().then(r => setAllDrugs(r.data.drugs || [])).catch(() => {})
  }, [])

  const handleInput = (val) => {
    setDrugName(val)
    if (val.length > 1) {
      const filtered = allDrugs.filter(d => d.toLowerCase().includes(val.toLowerCase())).slice(0, 6)
      setSuggestions(filtered)
      setShowSuggestions(filtered.length > 0)
    } else {
      setShowSuggestions(false)
    }
  }

  const handlePredict = async () => {
    if (!drugName.trim()) { setError('Please enter a drug name.'); return }

    // 1. Strict Validation: Check if the input is actually in the drug list
    const isRealDrug = allDrugs.some(d => d.toLowerCase() === drugName.trim().toLowerCase());

    if (!isRealDrug) {
      setError(`"${drugName}" is not a valid drug in our database. Please select a drug from the suggestions.`);
      setResult(null);
      return;
    }

    // 2. Proceed only if it's a real drug
    setLoading(true); 
    setError(''); 
    setResult(null); 
    setShowSuggestions(false);
    
    try {
      const res = await predictSideEffects(drugName.trim(), selectedModel)
      setResult(res.data)
    } catch (e) {
      setError(e.response?.data?.detail || 'Prediction failed.')
    }
    setLoading(false)
  }

  const confidenceColor = (c) => c >= 0.85 ? '#2dd4bf' : c >= 0.70 ? '#0ea5e9' : '#f59e0b'

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <PageHeader
        title="Drug Side Effect Prediction"
        subtitle="Enter a drug name and select a model to predict possible adverse effects"
        badge="AI Prediction Engine"
      />

      {/* Search box */}
      <div className="glass-card p-6 mb-6">
        <div className="flex gap-4 flex-wrap">
          {/* Drug input */}
          <div className="flex-1 relative" style={{ minWidth: 220 }}>
            <label className="block text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: '#475569' }}>
              Drug Name
            </label>
            <div className="relative">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: '#334155' }} />
              <input
                className="search-input pl-10"
                placeholder="e.g. Aspirin, Metformin..."
                value={drugName}
                onChange={e => handleInput(e.target.value)}
                onKeyDown={e => {
  if (e.key === 'Enter') {
    // If there's a suggestion visible, pick the first one automatically
    if (showSuggestions && suggestions.length > 0) {
      setDrugName(suggestions[0]);
      setShowSuggestions(false);
      // We use the suggestion directly since state updates are async
      handlePredictWithDrug(suggestions[0]); 
    } else {
      handlePredict();
    }
  }
}}
              />
              {showSuggestions && (
                <div className="absolute left-0 right-0 top-full mt-1 z-50 rounded-xl overflow-hidden"
                  style={{ background: '#0d1526', border: '1px solid rgba(56,189,248,0.2)', boxShadow: '0 8px 32px rgba(0,0,0,0.5)' }}>
                  {suggestions.map(s => (
                    <button key={s} onClick={() => { setDrugName(s); setShowSuggestions(false) }}
                      className="w-full text-left px-4 py-3 text-sm transition-colors"
                      style={{ color: '#94a3b8', borderBottom: '1px solid rgba(56,189,248,0.06)' }}
                      onMouseEnter={e => e.target.style.background = 'rgba(14,165,233,0.08)'}
                      onMouseLeave={e => e.target.style.background = 'transparent'}>
                      <Pill size={13} className="inline mr-2 opacity-50" />{s}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Model selector */}
          <div style={{ minWidth: 160 }}>
            <label className="block text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: '#475569' }}>
              Model
            </label>
            <div className="relative">
              <select
                value={selectedModel}
                onChange={e => setSelectedModel(e.target.value)}
                className="search-input appearance-none pr-10 cursor-pointer"
                style={{ background: '#0d1526' }}>
                {MODELS.map(m => (
                  <option key={m} value={m}>{m}{m === 'GAT' ? ' ★ (Best)' : ''}</option>
                ))}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#475569' }} />
            </div>
          </div>

          {/* Predict button */}
          <div className="flex items-end">
            <button onClick={handlePredict} disabled={loading} className="btn-primary" style={{ height: 49 }}>
              {loading ? (
                <><div className="spinner" style={{ width: 16, height: 16 }} /> Analyzing...</>
              ) : (
                <><Zap size={16} /> Predict</>
              )}
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-4 flex items-center gap-2 px-4 py-3 rounded-xl text-sm"
            style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171' }}>
            <AlertTriangle size={15} />{error}
          </div>
        )}
      </div>

      {/* Result */}
      {result && (
        <div className="glass-card p-6 animate-fade-up">
          {/* Result header */}
          <div className="flex items-start justify-between mb-6 flex-wrap gap-4">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <CheckCircle size={20} style={{ color: '#2dd4bf' }} />
                <h2 className="text-xl font-bold text-white">{result.drug_name}</h2>
              </div>
              <div className="flex items-center gap-3 flex-wrap">
                <span className="text-xs px-2 py-1 rounded-lg font-semibold"
                  style={{ background: `rgba(${result.model_used === 'GAT' ? '251,191,36' : '14,165,233'},0.1)`,
                           color: MODEL_COLORS[result.model_used], border: `1px solid ${MODEL_COLORS[result.model_used]}44` }}>
                  {result.model_used} Model
                </span>
                <span className="text-xs" style={{ color: '#475569' }}>
                  {result.total_side_effects} side effects detected · {Math.round(result.confidence * 100)}% avg confidence
                </span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold" style={{ color: '#fbbf24' }}>
                {Math.round(result.model_accuracy * 100)}%
              </div>
              <div className="text-xs" style={{ color: '#475569' }}>Model Accuracy</div>
            </div>
          </div>

          {/* Side effects grid */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-widest mb-4" style={{ color: '#475569' }}>
              Predicted Side Effects
            </h3>
            <div className="grid grid-cols-1 gap-2">
              {result.predictions?.map((p, i) => (
                <div key={i} className="flex items-center justify-between px-4 py-3 rounded-xl"
                  style={{ background: 'rgba(14,165,233,0.04)', border: '1px solid rgba(56,189,248,0.06)',
                           animationDelay: `${i * 40}ms` }} >
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full" style={{ background: confidenceColor(p.confidence) }} />
                    <span className="text-sm font-medium" style={{ color: '#cbd5e1' }}>{p.side_effect}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-24 h-1.5 rounded-full" style={{ background: 'rgba(255,255,255,0.05)' }}>
                      <div className="h-full rounded-full" style={{
                        width: `${Math.round(p.confidence * 100)}%`,
                        background: `linear-gradient(90deg, ${confidenceColor(p.confidence)}88, ${confidenceColor(p.confidence)})`
                      }} />
                    </div>
                    <span className="text-xs font-mono font-bold w-10 text-right"
                      style={{ color: confidenceColor(p.confidence) }}>
                      {Math.round(p.confidence * 100)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Disclaimer */}
          <div className="mt-6 px-4 py-3 rounded-xl text-xs flex items-start gap-2"
            style={{ background: 'rgba(251,191,36,0.06)', border: '1px solid rgba(251,191,36,0.15)', color: '#78716c' }}>
            <AlertTriangle size={13} className="flex-shrink-0 mt-0.5" style={{ color: '#fbbf24' }} />
            This is an AI research prototype. Predictions are for academic purposes only and should not replace professional medical advice.
          </div>
        </div>
      )}
    </div>
  )
}
