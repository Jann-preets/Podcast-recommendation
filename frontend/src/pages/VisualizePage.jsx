import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { BarChart2, ScatterChart, GitBranch, Award, Layers, RefreshCw } from 'lucide-react'
import { fetchVisualization, fetchClusters } from '../utils/api'
import ClusterChart from '../components/ClusterChart'
import DendrogramChart from '../components/DendrogramChart'

function StatCard({ icon: Icon, label, value, color = '#00f5ff', delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="glass rounded-2xl p-5"
      style={{ border: `1px solid ${color}22` }}
    >
      <div className="flex items-center gap-3 mb-3">
        <div className="w-9 h-9 rounded-lg flex items-center justify-center"
          style={{ background: `${color}15`, border: `1px solid ${color}30` }}>
          <Icon size={16} style={{ color }} />
        </div>
        <span className="text-xs text-white/40 font-mono uppercase tracking-widest">{label}</span>
      </div>
      <div className="text-3xl font-bold" style={{ color }}>{value}</div>
    </motion.div>
  )
}

export default function VisualizePage() {
  const [vizData, setVizData] = useState(null)
  const [clusterInfo, setClusterInfo] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeChart, setActiveChart] = useState('pca')
  const [error, setError] = useState(null)

  const loadData = async () => {
    setLoading(true)
    setError(null)
    try {
      const [viz, clusters] = await Promise.all([fetchVisualization(), fetchClusters()])
      setVizData(viz)
      setClusterInfo(clusters)
    } catch {
      setError('Could not load visualization data. Make sure the backend is running.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadData() }, [])

  const CHART_TABS = [
    { id: 'pca', label: 'PCA 2D', icon: ScatterChart },
    { id: 'tsne', label: 't-SNE 2D', icon: Layers },
    { id: 'dendro', label: 'Dendrogram', icon: GitBranch },
  ]

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">

        {/* Page header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(0,245,255,0.1)', border: '1px solid rgba(0,245,255,0.2)' }}>
              <BarChart2 size={18} className="text-cyan-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">ML Visualization</h1>
              <p className="text-white/30 text-sm">Hierarchical clustering analysis of your podcast dataset</p>
            </div>
            <button
              onClick={loadData}
              className="ml-auto p-2 rounded-lg glass transition-colors"
              style={{ cursor: 'pointer' }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              title="Refresh"
            >
              <RefreshCw size={14} className={`text-white/40 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </motion.div>

        {error && (
          <div className="glass rounded-2xl p-6 text-center mb-8" style={{ border: '1px solid rgba(255,68,68,0.3)' }}>
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}

        {/* Stats row */}
        {clusterInfo && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
            <StatCard icon={Layers} label="Clusters" value={clusterInfo.n_clusters} color="#00f5ff" delay={0} />
            <StatCard icon={Award} label="Silhouette Score" value={clusterInfo.silhouette_score} color="#00ff88" delay={0.1} />
            <StatCard icon={BarChart2} label="Total Podcasts"
              value={Object.values(clusterInfo.cluster_distribution).reduce((s, c) => s + c.count, 0)}
              color="#ffaa00" delay={0.2} />
            <StatCard icon={GitBranch} label="Algorithm" value="Ward" color="#ff00aa" delay={0.3} />
          </div>
        )}

        {/* Cluster distribution */}
        {clusterInfo && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="glass rounded-2xl p-6 mb-8"
            style={{ border: '1px solid rgba(255,255,255,0.06)' }}
          >
            <h3 className="text-sm font-mono text-white/40 uppercase tracking-widest mb-4">Cluster Distribution</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {Object.entries(clusterInfo.cluster_distribution).map(([id, info]) => (
                <div key={id} className="text-center p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
                  <div className="text-2xl font-bold font-mono text-white/80">{info.count}</div>
                  <div className="text-xs text-white/30 mt-1">Cluster {id}</div>
                  <div className="text-xs text-white/20 truncate">{info.dominant_genre}</div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Chart tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass rounded-2xl overflow-hidden"
          style={{ border: '1px solid rgba(255,255,255,0.06)' }}
        >
          {/* Tab bar */}
          <div className="flex" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            {CHART_TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveChart(id)}
                className="flex items-center gap-2 px-6 py-4 text-sm font-medium transition-all relative"
                style={{
                  color: activeChart === id ? '#00f5ff' : 'rgba(255,255,255,0.35)',
                  background: activeChart === id ? 'rgba(0,245,255,0.06)' : 'transparent',
                }}
              >
                <Icon size={14} />
                {label}
                {activeChart === id && (
                  <motion.div
                    layoutId="chart-tab-indicator"
                    className="absolute bottom-0 left-0 right-0 h-0.5"
                    style={{ background: '#00f5ff' }}
                  />
                )}
              </button>
            ))}
          </div>

          <div className="p-6">
            {loading ? (
              <div className="h-80 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-12 h-12 rounded-full border-2 border-cyan-400/30 border-t-cyan-400 animate-spin mx-auto mb-4" />
                  <p className="text-white/30 text-sm">Running ML pipeline...</p>
                </div>
              </div>
            ) : vizData ? (
              <div style={{ height: 450 }}>
                {activeChart === 'pca' && <ClusterChart data={vizData} mode="pca" />}
                {activeChart === 'tsne' && <ClusterChart data={vizData} mode="tsne" />}
                {activeChart === 'dendro' && <DendrogramChart data={vizData.dendrogram} />}
              </div>
            ) : null}

            {/* Chart description */}
            <div className="mt-4 p-4 rounded-xl" style={{ background: 'rgba(255,255,255,0.02)' }}>
              {activeChart === 'pca' && (
                <p className="text-white/30 text-xs leading-relaxed">
                  <span className="text-cyan-400 font-semibold">PCA (Principal Component Analysis)</span> reduces the
                  high-dimensional feature space (TF-IDF + genre + duration + rating) to 2D for visualization.
                  Each point is a podcast; clusters of similar colors were grouped by the model.
                </p>
              )}
              {activeChart === 'tsne' && (
                <p className="text-white/30 text-xs leading-relaxed">
                  <span className="text-cyan-400 font-semibold">t-SNE</span> is a nonlinear dimensionality reduction
                  that preserves local neighborhood structure. Tight clusters indicate podcasts with very similar
                  content patterns learned by the ML model.
                </p>
              )}
              {activeChart === 'dendro' && (
                <p className="text-white/30 text-xs leading-relaxed">
                  <span className="text-cyan-400 font-semibold">Dendrogram (Ward Linkage)</span> shows the hierarchical
                  merging of podcast clusters. Each bar represents one merge step; the height is the linkage
                  distance — taller bars indicate more distinct cluster separations.
                </p>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
