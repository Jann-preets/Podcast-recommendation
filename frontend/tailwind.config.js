/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['"Clash Display"', 'sans-serif'],
        body: ['"Cabinet Grotesk"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        cosmos: {
          50: '#f0e8ff',
          100: '#d9c5ff',
          200: '#b48aff',
          300: '#9157ff',
          400: '#7c3aed',
          500: '#6d28d9',
          600: '#5b21b6',
          700: '#4c1d95',
          800: '#2e1065',
          900: '#1a0938',
          950: '#0d0520',
        },
        neon: {
          cyan: '#00f5ff',
          magenta: '#ff00aa',
          green: '#00ff88',
          amber: '#ffaa00',
        },
      },
      backgroundImage: {
        'cosmos-gradient': 'radial-gradient(ellipse at top, #1a0938 0%, #0d0520 50%, #000000 100%)',
        'card-gradient': 'linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.02) 100%)',
        'glow-cyan': 'radial-gradient(circle, rgba(0,245,255,0.15) 0%, transparent 70%)',
        'glow-magenta': 'radial-gradient(circle, rgba(255,0,170,0.15) 0%, transparent 70%)',
      },
      boxShadow: {
        'glow-sm': '0 0 10px rgba(0,245,255,0.3)',
        'glow-md': '0 0 20px rgba(0,245,255,0.4), 0 0 40px rgba(0,245,255,0.15)',
        'glow-lg': '0 0 30px rgba(0,245,255,0.5), 0 0 60px rgba(0,245,255,0.2)',
        'card': '0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.1)',
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 3s ease-in-out infinite',
        'shimmer': 'shimmer 2s infinite',
        'spin-slow': 'spin 20s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 10px rgba(0,245,255,0.2)' },
          '50%': { boxShadow: '0 0 30px rgba(0,245,255,0.6), 0 0 60px rgba(0,245,255,0.2)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
}
