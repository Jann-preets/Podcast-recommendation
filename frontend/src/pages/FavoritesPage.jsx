import { motion, AnimatePresence } from 'framer-motion'
import { Heart, Trash2, Radio } from 'lucide-react'
import PodcastCard from '../components/PodcastCard'
import { useLocalStorage } from '../hooks/useLocalStorage'
import toast from 'react-hot-toast'

export default function FavoritesPage({ onSelectPodcast }) {
  const [favorites, setFavorites] = useLocalStorage('podcast_favorites', [])

  const removeFavorite = (podcast) => {
    setFavorites((prev) => prev.filter((p) => p.podcast_name !== podcast.podcast_name))
    toast('Removed from favorites', { icon: '💔' })
  }

  const clearAll = () => {
    setFavorites([])
    toast('Cleared all favorites')
  }

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-10"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(255,0,170,0.1)', border: '1px solid rgba(255,0,170,0.2)' }}>
              <Heart size={18} className="text-pink-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Favorites</h1>
              <p className="text-white/30 text-sm">{favorites.length} saved podcast{favorites.length !== 1 ? 's' : ''}</p>
            </div>
          </div>

          {favorites.length > 0 && (
            <button
              onClick={clearAll}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium glass transition-colors"
              style={{ border: '1px solid rgba(255,68,68,0.15)', color: 'rgba(239,68,68,0.6)' }}
              onMouseEnter={e => { e.currentTarget.style.color = 'rgb(239,68,68)'; e.currentTarget.style.background = 'rgba(255,255,255,0.04)' }}
              onMouseLeave={e => { e.currentTarget.style.color = 'rgba(239,68,68,0.6)'; e.currentTarget.style.background = 'transparent' }}
            >
              <Trash2 size={12} />
              Clear all
            </button>
          )}
        </motion.div>

        <AnimatePresence>
          {favorites.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-32"
            >
              <div className="w-20 h-20 rounded-full mx-auto flex items-center justify-center mb-6"
                style={{ background: 'rgba(255,0,170,0.06)', border: '1px solid rgba(255,0,170,0.15)' }}>
                <Heart size={32} className="text-pink-400/40" />
              </div>
              <p className="text-white/25 text-lg">No favorites yet</p>
              <p className="text-sm mt-2" style={{ color: 'rgba(255,255,255,0.15)' }}>
                Heart any podcast on the Discover page to save it here
              </p>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
            >
              {favorites.map((podcast, i) => (
                <motion.div
                  key={podcast.podcast_name}
                  layout
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.3 }}
                >
                  <PodcastCard
                    podcast={podcast}
                    onClick={onSelectPodcast}
                    onFavorite={removeFavorite}
                    isFavorite={true}
                    delay={i * 0.04}
                  />
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
