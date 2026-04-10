import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import {
  Chart as ChartJS,
  BarController,
  BarElement,
  LinearScale,
  CategoryScale,
  Tooltip,
} from 'chart.js'

// FIX: Must register BarController + BarElement (was registering LineController — wrong type)
ChartJS.register(BarController, BarElement, LinearScale, CategoryScale, Tooltip)

export default function DendrogramChart({ data }) {
  const canvasRef = useRef(null)
  const chartRef = useRef(null)

  useEffect(() => {
    if (!data || !canvasRef.current) return

    const ctx = canvasRef.current.getContext('2d')
    if (chartRef.current) chartRef.current.destroy()

    const steps = data.slice(0, 30)
    const labels = steps.map((_, i) => `Merge ${i + 1}`) // FIX: removed unused `s` param
    const distances = steps.map((s) => s.distance)
    // FIX: removed `const sizes` — was declared but never used

    const maxDist = Math.max(...distances)
    const colors = distances.map((d) => {
      const t = d / maxDist
      const r = Math.round(0 + t * 255)
      const g = Math.round(245 - t * 200)
      const b = Math.round(255 - t * 170)
      return `rgba(${r},${g},${b},0.8)`
    })

    chartRef.current = new ChartJS(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Merge Distance',
            data: distances,
            backgroundColor: colors,
            borderColor: colors.map((c) => c.replace('0.8', '1')),
            borderWidth: 1,
            borderRadius: 3,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 600 },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => {
                const idx = ctx.dataIndex
                const step = steps[idx]
                return [
                  `Distance: ${step.distance.toFixed(3)}`,
                  `Merged clusters: ${step.cluster1} + ${step.cluster2}`,
                  `New cluster size: ${step.new_size}`,
                ]
              },
            },
            backgroundColor: 'rgba(13, 5, 32, 0.95)',
            borderColor: 'rgba(0, 245, 255, 0.3)',
            borderWidth: 1,
            bodyColor: 'rgba(255,255,255,0.7)',
            padding: 10,
            cornerRadius: 8,
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: {
              color: 'rgba(255,255,255,0.2)',
              font: { family: 'JetBrains Mono', size: 9 },
              maxRotation: 45,
            },
          },
          y: {
            grid: { color: 'rgba(255,255,255,0.04)' },
            ticks: { color: 'rgba(255,255,255,0.3)', font: { family: 'JetBrains Mono', size: 10 } },
            title: {
              display: true,
              text: 'Linkage Distance',
              color: 'rgba(255,255,255,0.4)',
              font: { size: 11 },
            },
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
  }, [data])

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
