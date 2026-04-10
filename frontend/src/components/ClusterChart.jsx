import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Chart as ChartJS,
  ScatterController,
  LinearScale,
  PointElement,
  Tooltip,
  Legend,
} from 'chart.js'

ChartJS.register(ScatterController, LinearScale, PointElement, Tooltip, Legend)

const CLUSTER_COLORS = [
  '#00f5ff', '#ff00aa', '#00ff88', '#ffaa00', '#8844ff',
  '#ff4444', '#44ff44', '#4444ff', '#ffff44', '#44ffff',
  '#ff8844', '#88ff44', '#4488ff', '#ff44ff', '#44ff88',
  '#ff8888', '#88ff88', '#8888ff',
]

export default function ClusterChart({ data, mode = 'pca' }) {
  const canvasRef = useRef(null)
  const chartRef = useRef(null)
  const [tooltip, setTooltip] = useState(null)

  useEffect(() => {
    if (!data || !canvasRef.current) return

    const ctx = canvasRef.current.getContext('2d')
    if (chartRef.current) {
      chartRef.current.destroy()
    }

    const points = mode === 'pca' ? data.pca : data.tsne
    if (!points) return

    // Group by cluster
    const clusters = {}
    points.forEach((p) => {
      if (!clusters[p.cluster_id]) clusters[p.cluster_id] = []
      clusters[p.cluster_id].push(p)
    })

    const datasets = Object.entries(clusters).map(([clusterId, clusterPoints]) => ({
      label: `Cluster ${clusterId}`,
      data: clusterPoints.map((p) => ({
        x: p.x,
        y: p.y,
        podcast_name: p.podcast_name,
        genre: p.genre,
        rating: p.rating,
      })),
      backgroundColor: CLUSTER_COLORS[parseInt(clusterId) % CLUSTER_COLORS.length] + 'aa',
      borderColor: CLUSTER_COLORS[parseInt(clusterId) % CLUSTER_COLORS.length],
      borderWidth: 1,
      pointRadius: 5,
      pointHoverRadius: 8,
    }))

    chartRef.current = new ChartJS(ctx, {
      type: 'scatter',
      data: { datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 800, easing: 'easeInOutQuart' },
        plugins: {
          legend: {
            display: false,
          },
          tooltip: {
            callbacks: {
              label: (ctx) => {
                const p = ctx.raw
                return [`📻 ${p.podcast_name}`, `🎵 ${p.genre}`, `⭐ ${p.rating?.toFixed(1)}`]
              },
            },
            backgroundColor: 'rgba(13, 5, 32, 0.95)',
            borderColor: 'rgba(0, 245, 255, 0.3)',
            borderWidth: 1,
            titleColor: '#00f5ff',
            bodyColor: 'rgba(255,255,255,0.7)',
            padding: 10,
            cornerRadius: 8,
          },
        },
        scales: {
          x: {
            grid: { color: 'rgba(255,255,255,0.04)' },
            ticks: { color: 'rgba(255,255,255,0.3)', font: { family: 'JetBrains Mono', size: 10 } },
          },
          y: {
            grid: { color: 'rgba(255,255,255,0.04)' },
            ticks: { color: 'rgba(255,255,255,0.3)', font: { family: 'JetBrains Mono', size: 10 } },
          },
        },
      },
    })

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy()
        chartRef.current = null
      }
    }
  }, [data, mode])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="relative w-full h-full"
    >
      <canvas ref={canvasRef} style={{ width: '100%', height: '100%' }} />
    </motion.div>
  )
}
