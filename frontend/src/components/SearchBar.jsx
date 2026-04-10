import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Mic, X } from 'lucide-react'

export default function SearchBar({ value, onChange, onSubmit, placeholder = 'Search podcasts...', podcasts = [] }) {
  const [focused, setFocused] = useState(false)
  const [listening, setListening] = useState(false)
  const [suggestions, setSuggestions] = useState([])
  const inputRef = useRef(null)
  const recognitionRef = useRef(null)

  // Filter suggestions
  useEffect(() => {
    if (!value || value.length < 2) {
      setSuggestions([])
      return
    }
    const matches = podcasts
      .filter((p) =>
        p.podcast_name.toLowerCase().includes(value.toLowerCase()) ||
        p.genre.toLowerCase().includes(value.toLowerCase())
      )
      .slice(0, 6)
    setSuggestions(matches)
  }, [value, podcasts])

  // Voice search
  const startVoiceSearch = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      alert('Voice search not supported in this browser.')
      return
    }
    const recognition = new SpeechRecognition()
    recognition.continuous = false
    recognition.interimResults = false
    recognition.lang = 'en-US'
    recognitionRef.current = recognition

    recognition.onstart = () => setListening(true)
    recognition.onend = () => setListening(false)
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript
      onChange(transcript)
      inputRef.current?.focus()
    }
    recognition.onerror = () => setListening(false)
    recognition.start()
  }, [onChange])

  const stopVoiceSearch = () => {
    recognitionRef.current?.stop()
    setListening(false)
  }

  return (
    <div className="relative w-full">
      <motion.div
        animate={{
          boxShadow: focused
            ? '0 0 0 2px rgba(0,245,255,0.3), 0 0 30px rgba(0,245,255,0.1)'
            : '0 0 0 1px rgba(255,255,255,0.08)',
        }}
        className="flex items-center gap-3 glass rounded-2xl px-4 py-3 transition-all duration-200"
      >
        <Search size={18} className="text-white/40 flex-shrink-0" />

        <input
          ref={inputRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 200)}
          onKeyDown={(e) => e.key === 'Enter' && onSubmit?.()}
          placeholder={placeholder}
          className="flex-1 bg-transparent outline-none text-white/80 placeholder-white/25 text-sm"
        />

        <div className="flex items-center gap-1">
          {value && (
            <button onClick={() => onChange('')} className="p-1 rounded hover:bg-white/10 transition-colors">
              <X size={14} className="text-white/40" />
            </button>
          )}
          <button
            onMouseDown={(e) => e.preventDefault()}
            onClick={listening ? stopVoiceSearch : startVoiceSearch}
            className="p-1.5 rounded-lg transition-all"
            style={{
              background: listening ? 'rgba(255,0,170,0.15)' : 'transparent',
              border: listening ? '1px solid rgba(255,0,170,0.3)' : '1px solid transparent',
            }}
            title="Voice Search"
          >
            {listening ? (
              <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 0.8 }}>
                <Mic size={14} className="text-pink-400" />
              </motion.div>
            ) : (
              <Mic size={14} className="text-white/30 hover:text-white/60" />
            )}
          </button>
        </div>
      </motion.div>

      {/* Suggestions dropdown */}
      <AnimatePresence>
        {focused && suggestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full left-0 right-0 mt-2 glass-strong rounded-xl overflow-hidden z-50"
            style={{ border: '1px solid rgba(0,245,255,0.15)' }}
          >
            {suggestions.map((podcast, i) => (
              <motion.button
                key={podcast.podcast_name}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.03 }}
                onClick={() => {
                  onChange(podcast.podcast_name)
                  onSubmit?.(podcast.podcast_name)
                  setSuggestions([])
                }}
                className="w-full flex items-center gap-3 px-4 py-3 transition-colors text-left last:border-0"
                style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <Search size={12} className="text-white/20 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <span className="text-sm text-white/80 truncate block">{podcast.podcast_name}</span>
                </div>
                <span className="text-xs text-white/30 flex-shrink-0">{podcast.genre}</span>
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
