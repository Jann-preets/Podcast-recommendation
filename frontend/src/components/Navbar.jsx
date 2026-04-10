import { motion } from 'framer-motion'
import { Radio, Heart, BarChart2, Home, Menu, X } from 'lucide-react'
import { useState } from 'react'

const NAV_ITEMS = [
  { id: 'home', label: 'Discover', icon: Home },
  { id: 'visualize', label: 'Visualize', icon: BarChart2 },
  { id: 'favorites', label: 'Favorites', icon: Heart },
]

export default function Navbar({ activePage, setActivePage, favoritesCount = 0 }) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <motion.nav
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
      className="fixed top-0 left-0 right-0 z-50 glass"
      style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
        {/* Logo */}
        <button
          onClick={() => setActivePage('home')}
          className="flex items-center gap-2.5 group"
        >
          <div className="w-8 h-8 rounded-lg flex items-center justify-center relative"
            style={{ background: 'linear-gradient(135deg, #00f5ff22, #7c3aed22)', border: '1px solid rgba(0,245,255,0.3)' }}>
            <Radio size={16} className="text-cyan-400" />
            <div className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ boxShadow: '0 0 20px rgba(0,245,255,0.4)' }} />
          </div>
          <div>
            <span className="font-bold text-white text-sm tracking-tight">PodcastAI</span>
            <div className="text-xs text-white/25 font-mono leading-none">ML Recommender</div>
          </div>
        </button>

        {/* Desktop nav */}
        <div className="hidden sm:flex items-center gap-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActivePage(id)}
              className="relative flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200"
              style={{
                color: activePage === id ? '#00f5ff' : 'rgba(255,255,255,0.5)',
                background: activePage === id ? 'rgba(0,245,255,0.08)' : 'transparent',
              }}
            >
              <Icon size={14} />
              {label}
              {id === 'favorites' && favoritesCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-xs flex items-center justify-center font-bold"
                  style={{ background: '#ff00aa', fontSize: '0.6rem' }}>
                  {favoritesCount}
                </span>
              )}
              {activePage === id && (
                <motion.div
                  layoutId="nav-indicator"
                  className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full"
                  style={{ background: '#00f5ff', bottom: 4 }}
                />
              )}
            </button>
          ))}
        </div>

        {/* Mobile menu toggle */}
        <button
          className="sm:hidden p-2 rounded-lg glass"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X size={16} className="text-white/60" /> : <Menu size={16} className="text-white/60" />}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="sm:hidden px-4 py-3 space-y-1"
          style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}
        >
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => { setActivePage(id); setMenuOpen(false) }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all"
              style={{
                color: activePage === id ? '#00f5ff' : 'rgba(255,255,255,0.5)',
                background: activePage === id ? 'rgba(0,245,255,0.08)' : 'transparent',
              }}
            >
              <Icon size={14} />
              {label}
              {id === 'favorites' && favoritesCount > 0 && (
                <span className="ml-auto w-5 h-5 rounded-full text-xs flex items-center justify-center font-bold"
                  style={{ background: '#ff00aa' }}>
                  {favoritesCount}
                </span>
              )}
            </button>
          ))}
        </motion.div>
      )}
    </motion.nav>
  )
}
