import { motion } from 'framer-motion'
import { Star, Clock, Headphones, Heart } from 'lucide-react'

const GENRE_COLORS = {
  'True Crime': ['#ff4444', '#ff000033'],
  'Technology': ['#00f5ff', '#00f5ff22'],
  'Business': ['#ffaa00', '#ffaa0022'],
  'Health & Wellness': ['#00ff88', '#00ff8822'],
  'Comedy': ['#ffdd00', '#ffdd0022'],
  'History': ['#cc8800', '#cc880022'],
  'Science': ['#00aaff', '#00aaff22'],
  'Politics': ['#ff6600', '#ff660022'],
  'Sports': ['#44ff44', '#44ff4422'],
  'Education': ['#aa88ff', '#aa88ff22'],
  'Society & Culture': ['#ff88aa', '#ff88aa22'],
  'Arts': ['#ff44ff', '#ff44ff22'],
  'Music': ['#ff88ff', '#ff88ff22'],
  'Fiction': ['#8844ff', '#8844ff22'],
  'News': ['#44aaff', '#44aaff22'],
  'Self-Improvement': ['#00ffcc', '#00ffcc22'],
  'Finance': ['#ffcc44', '#ffcc4422'],
  'Philosophy': ['#cc44ff', '#cc44ff22'],
}

function StarRating({ rating }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={12}
          className={star <= Math.round(rating) ? 'text-yellow-400 fill-yellow-400' : 'text-white/20'}
        />
      ))}
      <span className="text-xs text-white/50 ml-1 font-mono">{rating.toFixed(1)}</span>
    </div>
  )
}

export default function PodcastCard({
  podcast,
  onClick,
  onFavorite,
  isFavorite = false,
  showCluster = false,
  compact = false,
  delay = 0,
}) {
  const [color, bgColor] = GENRE_COLORS[podcast.genre] || ['#aaaaaa', '#aaaaaa22']

  const initials = podcast.podcast_name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase()

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: [0.34, 1.56, 0.64, 1] }}
      whileHover={{ y: -6, scale: 1.02 }}
      className="podcast-card glass rounded-2xl overflow-hidden cursor-pointer group relative"
      style={{ border: `1px solid ${color}22` }}
      onClick={() => onClick?.(podcast)}
    >
      {/* Glow on hover */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl pointer-events-none"
        style={{ background: `radial-gradient(circle at 50% 0%, ${color}15 0%, transparent 70%)` }}
      />

      {/* Top accent bar */}
      <div className="h-0.5 w-full" style={{ background: `linear-gradient(90deg, transparent, ${color}, transparent)` }} />

      <div className={`p-4 ${compact ? 'p-3' : 'p-5'}`}>
        <div className="flex items-start gap-3">
          {/* Avatar */}
          <div
            className="rounded-xl flex items-center justify-center text-white font-bold flex-shrink-0"
            style={{
              width: compact ? 40 : 48,
              height: compact ? 40 : 48,
              background: `linear-gradient(135deg, ${color}44, ${color}22)`,
              border: `1px solid ${color}44`,
              fontSize: compact ? '0.8rem' : '1rem',
            }}
          >
            {initials}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <h3
                className="font-semibold text-white/90 leading-tight truncate"
                style={{ fontSize: compact ? '0.85rem' : '0.95rem' }}
              >
                {podcast.podcast_name}
              </h3>
              {onFavorite && (
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onFavorite(podcast)
                  }}
                  className="flex-shrink-0 transition-transform hover:scale-110"
                >
                  <Heart
                    size={14}
                    className={isFavorite ? 'text-pink-400 fill-pink-400' : 'text-white/30 hover:text-pink-400'}
                  />
                </button>
              )}
            </div>

            {/* Genre tag */}
            <span
              className="genre-tag inline-block mt-1"
              style={{ color, background: bgColor, border: `1px solid ${color}33` }}
            >
              {podcast.genre}
            </span>
          </div>
        </div>

        {!compact && (
          <p className="text-white/40 text-xs mt-3 leading-relaxed line-clamp-2">
            {podcast.description}
          </p>
        )}

        <div className="flex items-center justify-between mt-3">
          <StarRating rating={podcast.rating} />
          <div className="flex items-center gap-3 text-white/30">
            <div className="flex items-center gap-1">
              <Clock size={11} />
              <span className="text-xs font-mono">{podcast.duration_minutes}m</span>
            </div>
            {showCluster && (
              <div className="flex items-center gap-1">
                <Headphones size={11} />
                <span className="text-xs font-mono">C{podcast.cluster_id}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  )
}
