import { useState, useEffect, useCallback, lazy, Suspense } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, Radio, ChevronDown, Zap, TrendingUp, Shuffle } from 'lucide-react'
import toast from 'react-hot-toast'

import { fetchPodcasts, fetchRecommendations } from '../utils/api'
import SearchBar from '../components/SearchBar'
import PodcastCard from '../components/PodcastCard'
import RecommendationCard from '../components/RecommendationCard'
import { SkeletonCard, SkeletonRecommendation } from '../components/SkeletonCard'
import ErrorBoundary from '../components/ErrorBoundary'
import { useLocalStorage } from '../hooks/useLocalStorage'

const HeroScene = lazy(() => import('../components/HeroScene'))

const GENRES = [
  'All', 'True Crime', 'Technology', 'Business', 'Health & Wellness', 'Comedy',
  'History', 'Science', 'Politics', 'Sports', 'Education', 'Society & Culture',
  'Arts', 'Music', 'Fiction', 'News', 'Self-Improvement', 'Finance', 'Philosophy',
]

export default function HomePage() {
  const [podcasts, setPodcasts] = useState([])
  const [filtered, setFiltered] = useState([])
  const [search, setSearch] = useState('')
  const [selectedGenre, setSelectedGenre] = useState('All')
  const [selected, setSelected] = useState(null)
  const [recommendations, setRecommendations] = useState([])
  const [topN, setTopN] = useState(5)
  const [loading, setLoading] = useState(true)
  const [recLoading, setRecLoading] = useState(false)
  const [favorites, setFavorites] = useLocalStorage('podcast_favorites', [])
  const [recentlyViewed, setRecentlyViewed] = useLocalStorage('recently_viewed', [])
  const [clickCounts, setClickCounts] = useLocalStorage('click_counts', {})

  // Load all podcasts on mount
  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true)
        const data = await fetchPodcasts({ limit: 300 })
        setPodcasts(data.podcasts || [])
      } catch {
        toast.error('Could not connect to the API. Make sure the backend is running.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  // Filter podcasts whenever search/genre changes
  useEffect(() => {
    let result = [...podcasts]
    if (selectedGenre !== 'All') {
      result = result.filter((p) => p.genre === selectedGenre)
    }
    if (search.length >= 2) {
      const q = search.toLowerCase()
      result = result.filter(
        (p) =>
          p.podcast_name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.genre.toLowerCase().includes(q)
      )
    }
    setFiltered(result)
  }, [podcasts, search, selectedGenre])

  const handlePodcastSelect = useCallback(async (podcast) => {
    setSelected(podcast)
    setRecommendations([])

    // Track click
    setClickCounts((prev) => ({ ...prev, [podcast.podcast_name]: (prev[podcast.podcast_name] || 0) + 1 }))

    // Recently viewed
    setRecentlyViewed((prev) => {
      const filtered = prev.filter((p) => p.podcast_name !== podcast.podcast_name)
      return [podcast, ...filtered].slice(0, 8)
    })

    setRecLoading(true)
    try {
      const data = await fetchRecommendations(podcast.podcast_name, topN)
      setRecommendations(data.recommendations || [])
      toast.success(`Found ${data.recommendations?.length || 0} recommendations!`, {
        icon: '🎙️',
        style: { background: '#0d0520', border: '1px solid rgba(0,245,255,0.2)', color: '#f0e8ff' },
      })
    } catch {
      toast.error('Failed to get recommendations.')
    } finally {
      setRecLoading(false)
    }

    // Scroll to recommendations
    setTimeout(() => {
      document.getElementById('recommendations-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 100)
  }, [topN, setClickCounts, setRecentlyViewed])

  const toggleFavorite = useCallback((podcast) => {
    setFavorites((prev) => {
      const exists = prev.find((p) => p.podcast_name === podcast.podcast_name)
      if (exists) {
        toast('Removed from favorites', { icon: '💔' })
        return prev.filter((p) => p.podcast_name !== podcast.podcast_name)
      } else {
        toast.success('Added to favorites!', { icon: '❤️' })
        return [podcast, ...prev]
      }
    })
  }, [setFavorites])

  const isFavorite = (podcast) => favorites.some((p) => p.podcast_name === podcast.podcast_name)

  const pickRandom = () => {
    if (filtered.length === 0) return
    const random = filtered[Math.floor(Math.random() * filtered.length)]
    handlePodcastSelect(random)
    setSearch(random.podcast_name)
  }

  return (
    <div className="min-h-screen">
      {/* ── Hero Section ─────────────────────────────── */}
      <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden pt-16">
        {/* Background effects — FIX: use inline style instead of Tailwind arbitrary bg classes */}
        <div className="absolute inset-0" style={{
          background: 'radial-gradient(ellipse at top, #1a0938 0%, #0d0520 50%, #000000 100%)'
        }} />
        <div className="absolute inset-0 opacity-40" style={{
          backgroundImage: 'linear-gradient(rgba(0,245,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,245,255,0.03) 1px, transparent 1px)',
          backgroundSize: '50px 50px'
        }} />
        <div className="absolute top-1/3 left-1/4 w-96 h-96 rounded-full blur-3xl opacity-20"
          style={{ background: 'radial-gradient(circle, #7c3aed, transparent)' }} />
        <div className="absolute top-1/2 right-1/4 w-64 h-64 rounded-full blur-3xl" style={{ opacity: 0.15,
          background: 'radial-gradient(circle, #00f5ff, transparent)' }} />

        {/* Three.js scene */}
        <Suspense fallback={null}>
          <HeroScene />
        </Suspense>

        {/* Hero content */}
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-6 text-xs font-mono text-white/50"
              style={{ border: '1px solid rgba(0,245,255,0.2)' }}>
              <Zap size={12} className="text-cyan-400" />
              Powered by Agglomerative Hierarchical Clustering
            </div>

            <h1 className="text-5xl sm:text-7xl font-bold tracking-tight mb-6 leading-none">
              <span className="text-white">Discover Your</span>
              <br />
              <span className="gradient-text">Next Obsession</span>
            </h1>

            <p className="text-white/40 text-lg max-w-2xl mx-auto mb-10 leading-relaxed">
              An AI engine that learns podcast patterns using real machine learning —
              hierarchical clustering, TF-IDF, and cosine similarity — to surface the
              perfect listen.
            </p>
          </motion.div>

          {/* Search bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="max-w-2xl mx-auto"
          >
            <SearchBar
              value={search}
              onChange={setSearch}
              onSubmit={(name) => {
                const match = podcasts.find((p) => p.podcast_name.toLowerCase() === (name || search).toLowerCase())
                if (match) handlePodcastSelect(match)
              }}
              podcasts={podcasts}
              placeholder="Search any podcast, genre, or topic..."
            />

            <div className="flex items-center justify-center gap-3 mt-4">
              <span className="text-white/20 text-xs font-mono">or</span>
              <button
                onClick={pickRandom}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium transition-all glass hover:bg-white/5"
                style={{ border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)' }}
              >
                <Shuffle size={12} />
                Surprise me
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5 }}
            className="absolute bottom-8 left-1/2 -translate-x-1/2"
          >
            <motion.div animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 2 }}>
              <ChevronDown size={24} className="text-white/20" />
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── Main Content ─────────────────────────────── */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-16">

        {/* Recently Viewed */}
        <AnimatePresence>
          {recentlyViewed.length > 0 && (
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-12"
            >
              <h2 className="text-sm font-mono text-white/30 uppercase tracking-widest mb-4 flex items-center gap-2">
                <TrendingUp size={14} />
                Recently Viewed
              </h2>
              <div className="flex gap-3 overflow-x-auto pb-2" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                {recentlyViewed.map((podcast, i) => (
                  <div key={podcast.podcast_name} className="w-52 flex-shrink-0">
                    <PodcastCard
                      podcast={podcast}
                      onClick={handlePodcastSelect}
                      onFavorite={toggleFavorite}
                      isFavorite={isFavorite(podcast)}
                      compact
                      delay={i * 0.05}
                    />
                  </div>
                ))}
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* Genre filter pills */}
        <div className="flex gap-2 overflow-x-auto pb-3 mb-8" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
          {GENRES.map((genre) => (
            <button
              key={genre}
              onClick={() => setSelectedGenre(genre)}
              className="flex-shrink-0 px-4 py-2 rounded-full text-xs font-semibold transition-all duration-200"
              style={{
                background: selectedGenre === genre ? 'rgba(0,245,255,0.15)' : 'rgba(255,255,255,0.04)',
                border: selectedGenre === genre ? '1px solid rgba(0,245,255,0.4)' : '1px solid rgba(255,255,255,0.08)',
                color: selectedGenre === genre ? '#00f5ff' : 'rgba(255,255,255,0.4)',
              }}
            >
              {genre}
            </button>
          ))}
        </div>

        {/* Podcast Grid */}
        <section className="mb-16">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-white/70">
              {selectedGenre === 'All' ? 'All Podcasts' : selectedGenre}
              <span className="ml-2 text-sm font-mono text-white/25">({filtered.length})</span>
            </h2>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filtered.slice(0, 40).map((podcast, i) => (
                <PodcastCard
                  key={podcast.podcast_name}
                  podcast={podcast}
                  onClick={handlePodcastSelect}
                  onFavorite={toggleFavorite}
                  isFavorite={isFavorite(podcast)}
                  showCluster
                  delay={i * 0.03}
                />
              ))}
            </div>
          )}
        </section>

        {/* Recommendations Section */}
        <section id="recommendations-section">
          <AnimatePresence mode="wait">
            {selected && (
              <motion.div
                key={selected.podcast_name}
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
              >
                {/* Section header */}
                <div className="flex items-center gap-3 mb-8">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ background: 'rgba(0,245,255,0.1)', border: '1px solid rgba(0,245,255,0.2)' }}>
                    <Sparkles size={18} className="text-cyan-400" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white">
                      Because you like{' '}
                      <span className="gradient-text">{selected.podcast_name}</span>
                    </h2>
                    <p className="text-white/30 text-sm">
                      Top {topN} ML-matched recommendations from cluster {selected.cluster_id}
                    </p>
                  </div>

                  {/* Top N slider */}
                  <div className="ml-auto flex items-center gap-3">
                    <span className="text-xs text-white/30 font-mono">Count:</span>
                    <input
                      type="range"
                      min={1}
                      max={10}
                      value={topN}
                      onChange={(e) => setTopN(parseInt(e.target.value))}
                      className="w-24"
                    />
                    <span className="text-xs font-mono text-cyan-400 w-4">{topN}</span>
                  </div>
                </div>

                {recLoading ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {Array.from({ length: topN }).map((_, i) => <SkeletonRecommendation key={i} />)}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {recommendations.map((rec, i) => (
                      <RecommendationCard
                        key={rec.podcast_name}
                        rec={rec}
                        rank={i + 1}
                        onFavorite={toggleFavorite}
                        isFavorite={isFavorite(rec)}
                        delay={i * 0.08}
                      />
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {!selected && !loading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-24"
            >
              <div className="w-20 h-20 rounded-full mx-auto flex items-center justify-center mb-6"
                style={{
                  background: 'rgba(0,245,255,0.06)',
                  border: '1px solid rgba(0,245,255,0.15)',
                  animation: 'pulseGlow 3s ease-in-out infinite',
                }}>
                <Radio size={32} className="text-cyan-400/60" />
              </div>
              <p className="text-white/25 text-lg">Select a podcast to get AI recommendations</p>
              <p className="text-sm mt-2" style={{ color: 'rgba(255,255,255,0.15)' }}>Our ML model will find your perfect matches</p>
            </motion.div>
          )}
        </section>
      </div>
    </div>
  )
}
