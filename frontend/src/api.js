import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: API_BASE,
  timeout: 60000,
})

export const trainModels = (models) =>
  api.post('/train', { models })

export const getTrainingStatus = () =>
  api.get('/train/status')

export const getModels = () =>
  api.get('/models')

export const predictSideEffects = (drug_name, model_name = 'GAT') =>
  api.post('/predict', { drug_name, model_name })

export const getDrugs = () =>
  api.get('/drugs')

export const getDatasetStats = () =>
  api.get('/dataset/stats')

export const getPredictionHistory = (limit = 20) =>
  api.get(`/predictions/history?limit=${limit}`)

export default api
