import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
})

export const fetchPodcasts = async (params = {}) => {
  const res = await api.get('/podcasts', { params })
  return res.data.data
}

export const fetchRecommendations = async (podcastName, topN = 5) => {
  const res = await api.post('/recommend', { podcast_name: podcastName, top_n: topN })
  return res.data.data
}

export const fetchClusters = async () => {
  const res = await api.get('/clusters')
  return res.data.data
}

export const fetchVisualization = async () => {
  const res = await api.get('/visualization')
  return res.data.data
}

export const fetchGenres = async () => {
  const res = await api.get('/genres')
  return res.data.data
}

export default api
