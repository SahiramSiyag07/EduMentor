/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Refined, human-crafted palette - warmer, less generic
        primary: {
          50: '#f8f6f4',
          100: '#f0ebe5',
          200: '#ddd4c8',
          300: '#c7b9a6',
          400: '#ae9a81',
          500: '#9a7f63',
          600: '#8b7055',
          700: '#705943',
          800: '#5d4a3a',
          900: '#4e3e33',
        },
        accent: {
          50: '#fef9f3',
          100: '#fdf0df',
          200: '#f9dec0',
          300: '#f4c99c',
          400: '#edb077',
          500: '#e89a58',
          600: '#dc823c',
          700: '#b86a2b',
          800: '#945626',
          900: '#764820',
        },
        dark: {
          50: '#f7f5f3',
          100: '#eee9e4',
          200: '#ddd4cb',
          300: '#c8bab0',
          400: '#ae9a8d',
          500: '#9a8273',
          600: '#8b7063',
          700: '#725c50',
          800: '#5e4c43',
          900: '#4e3f38',
          950: '#2a221e',
        },
        surface: {
          light: '#262220',
          subtle: '#1c1917',
          muted: '#262220',
          border: '#3d3835',
          text: '#f5f2ef',
          textMuted: '#a09a95',
        },
        dark: {
          surface: '#1c1917',
          card: '#262220',
          border: '#3d3835',
          text: '#f5f2ef',
          textMuted: '#a09a95',
        }
      },
      fontFamily: {
        // Human-crafted typography - editorial feel
        display: ['Playfair Display', 'Georgia', 'serif'],
        body: ['Source Sans 3', 'system-ui', 'sans-serif'],
        accent: ['DM Sans', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'display': ['4rem', { lineHeight: '1.1', letterSpacing: '-0.02em' }],
        'heading-1': ['2.75rem', { lineHeight: '1.2', letterSpacing: '-0.01em' }],
        'heading-2': ['2rem', { lineHeight: '1.25' }],
        'heading-3': ['1.5rem', { lineHeight: '1.3' }],
        'body-lg': ['1.125rem', { lineHeight: '1.6' }],
        'body': ['1rem', { lineHeight: '1.6' }],
        'small': ['0.875rem', { lineHeight: '1.5' }],
        'tiny': ['0.75rem', { lineHeight: '1.4' }],
      },
      boxShadow: {
        'soft': '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
        'card': '0 4px 6px -1px rgba(0, 0, 0, 0.07), 0 2px 4px -1px rgba(0, 0, 0, 0.04)',
        'elevated': '0 10px 15px -3px rgba(0, 0, 0, 0.08), 0 4px 6px -2px rgba(0, 0, 0, 0.04)',
        'float': '0 25px 50px -12px rgba(0, 0, 0, 0.15)',
      },
      borderRadius: {
        'card': '12px',
        'button': '8px',
        'input': '8px',
      },
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out forwards',
        'slide-up': 'slideUp 0.4s ease-out forwards',
        'scale-in': 'scaleIn 0.3s ease-out forwards',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
      backgroundImage: {
        'texture': "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23f0ebe5' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
      },
    },
  },
  plugins: [],
}