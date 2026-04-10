import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Toaster } from 'react-hot-toast'

import Navbar from './components/Navbar'
import HomePage from './pages/HomePage'
import VisualizePage from './pages/VisualizePage'
import FavoritesPage from './pages/FavoritesPage'
import ErrorBoundary from './components/ErrorBoundary'
import { useLocalStorage } from './hooks/useLocalStorage'

export default function App() {
  const [activePage, setActivePage] = useState('home')
  const [favorites] = useLocalStorage('podcast_favorites', [])

  const handleSetPage = (page) => setActivePage(page)

  const pageVariants = {
    initial: { opacity: 0, y: 16 },
    enter: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.34, 1.56, 0.64, 1] } },
    exit: { opacity: 0, y: -16, transition: { duration: 0.25, ease: 'easeIn' } },
  }

  return (
    <ErrorBoundary title="App failed to load" >
      <div className="relative min-h-screen" style={{ background: '#080412' }}>
        {/* Ambient background orbs */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full"
            style={{
              background: 'radial-gradient(ellipse 80% 60% at 20% 10%, rgba(124,58,237,0.12) 0%, transparent 60%), radial-gradient(ellipse 60% 40% at 80% 80%, rgba(0,245,255,0.06) 0%, transparent 60%)',
            }} />
        </div>

        <Navbar
          activePage={activePage}
          setActivePage={handleSetPage}
          favoritesCount={favorites.length}
        />

        <AnimatePresence mode="wait">
          {activePage === 'home' && (
            <motion.div key="home" variants={pageVariants} initial="initial" animate="enter" exit="exit">
              <ErrorBoundary title="Home page error">
                <HomePage />
              </ErrorBoundary>
            </motion.div>
          )}
          {activePage === 'visualize' && (
            <motion.div key="visualize" variants={pageVariants} initial="initial" animate="enter" exit="exit">
              <ErrorBoundary title="Visualization error">
                <VisualizePage />
              </ErrorBoundary>
            </motion.div>
          )}
          {activePage === 'favorites' && (
            <motion.div key="favorites" variants={pageVariants} initial="initial" animate="enter" exit="exit">
              <ErrorBoundary title="Favorites error">
                <FavoritesPage onSelectPodcast={() => handleSetPage('home')} />
              </ErrorBoundary>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer */}
        <footer className="relative z-10 text-center py-8" style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
          <p className="text-xs font-mono" style={{ color: 'rgba(255,255,255,0.15)' }}>
            PodcastAI · Agglomerative Hierarchical Clustering · TF-IDF · Cosine Similarity
          </p>
        </footer>

        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: '#0d0520',
              border: '1px solid rgba(255,255,255,0.1)',
              color: '#f0e8ff',
              fontFamily: 'Space Grotesk, sans-serif',
              fontSize: '13px',
            },
          }}
        />
      </div>
    </ErrorBoundary>
  )
}
