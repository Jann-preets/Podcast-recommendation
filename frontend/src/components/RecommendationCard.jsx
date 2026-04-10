import { motion } from 'framer-motion'
import { Sparkles, Star, Clock, Target, ChevronDown, ChevronUp, Heart } from 'lucide-react'
import { useState } from 'react'

const GENRE_COLORS = {
  'True Crime': '#ff4444',
  'Technology': '#00f5ff',
  'Business': '#ffaa00',
  'Health & Wellness': '#00ff88',
  'Comedy': '#ffdd00',
  'History': '#cc8800',
  'Science': '#00aaff',
  'Politics': '#ff6600',
  'Sports': '#44ff44',
  'Education': '#aa88ff',
  'Society & Culture': '#ff88aa',
  'Arts': '#ff44ff',
  'Music': '#ff88ff',
  'Fiction': '#8844ff',
  'News': '#44aaff',
  'Self-Improvement': '#00ffcc',
  'Finance': '#ffcc44',
  'Philosophy': '#cc44ff',
}

function SimilarityBar({ score }) {
  const pct = Math.round(score * 100)
  const color = pct >= 80 ? '#00ff88' : pct >= 60 ? '#00f5ff' : pct >= 40 ? '#ffaa00' : '#ff4444'
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
          className="h-full rounded-full"
          style={{ background: `linear-gradient(90deg, ${color}88, ${color})` }}
        />
      </div>
      <span className="text-xs font-mono font-semibold" style={{ color }}>
        {pct}%
      </span>
    </div>
  )
}

export default function RecommendationCard({ rec, rank, onFavorite, isFavorite, delay = 0 }) {
  const [expanded, setExpanded] = useState(false)
  const color = GENRE_COLORS[rec.genre] || '#aaaaaa'
  const initials = rec.podcast_name.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase()

  return (
    <motion.div
      initial={{ opacity: 0, x: -30 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay, ease: [0.34, 1.56, 0.64, 1] }}
      className="glass rounded-2xl overflow-hidden group relative"
      style={{ border: `1px solid ${color}22` }}
    >
      {/* Rank badge */}
      <div
        className="absolute top-3 right-3 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold font-mono z-10"
        style={{ background: `${color}22`, border: `1px solid ${color}44`, color }}
      >
        #{rank}
      </div>

      {/* Top accent */}
      <div className="h-0.5" style={{ background: `linear-gradient(90deg, transparent, ${color}88, transparent)` }} />

      <div className="p-5">
        <div className="flex items-start gap-4">
          {/* Avatar */}
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold flex-shrink-0"
            style={{ background: `linear-gradient(135deg, ${color}44, ${color}22)`, border: `1px solid ${color}44` }}
          >
            {initials}
          </div>

          <div className="flex-1 min-w-0 pr-8">
            <h3 className="font-semibold text-white/90 text-base leading-tight">{rec.podcast_name}</h3>
            <span
              className="genre-tag inline-block mt-1"
              style={{ color, background: `${color}18`, border: `1px solid ${color}33` }}
            >
              {rec.genre}
            </span>
          </div>
        </div>

        <p className="text-white/40 text-xs mt-3 leading-relaxed line-clamp-2">{rec.description}</p>

        {/* Stats row */}
        <div className="flex items-center gap-4 mt-3 text-white/40 text-xs font-mono">
          <div className="flex items-center gap-1">
            <Star size={11} className="text-yellow-400 fill-yellow-400" />
            <span>{rec.rating.toFixed(1)}</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock size={11} />
            <span>{rec.duration_minutes}m</span>
          </div>
          <div className="flex items-center gap-1">
            <Target size={11} />
            <span>Cluster {rec.cluster_id}</span>
          </div>
        </div>

        {/* Similarity bar */}
        <div className="mt-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-white/30 font-mono uppercase tracking-widest">Match score</span>
          </div>
          <SimilarityBar score={rec.similarity_score} />
        </div>

        {/* Why recommended toggle */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-2 mt-3 text-xs font-semibold transition-colors"
          style={{ color: `${color}cc` }}
        >
          <Sparkles size={12} />
          Why recommended?
          {expanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
        </button>

        <motion.div
          initial={false}
          animate={{ height: expanded ? 'auto' : 0, opacity: expanded ? 1 : 0 }}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
          className="overflow-hidden"
        >
          <div className="mt-3 space-y-2">
            {rec.reasons?.map((reason, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08 }}
                className="flex items-start gap-2 text-xs text-white/50"
              >
                <div className="w-1 h-1 rounded-full mt-1.5 flex-shrink-0" style={{ background: color }} />
                {reason}
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Actions */}
        <div className="flex items-center gap-2 mt-4 pt-3 border-t border-white/5">
          <button
            onClick={() => onFavorite?.(rec)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
            style={{
              background: isFavorite ? `${color}22` : 'rgba(255,255,255,0.04)',
              border: `1px solid ${isFavorite ? color + '44' : 'rgba(255,255,255,0.08)'}`,
              color: isFavorite ? color : 'rgba(255,255,255,0.4)',
            }}
          >
            <Heart size={11} className={isFavorite ? 'fill-current' : ''} />
            {isFavorite ? 'Saved' : 'Save'}
          </button>
        </div>
      </div>
    </motion.div>
  )
}
