/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#eef2f9',
          100: '#d7e0ef',
          200: '#b0c1df',
          300: '#88a2cf',
          400: '#5a7fb8',
          500: '#38609c',
          600: '#2a4b7c',
          700: '#1f3a60',
          800: '#152a47',
          900: '#0d1c31',
          950: '#080f1c',
        },
        gold: {
          50: '#fbf7ec',
          100: '#f5ebcb',
          200: '#ecd693',
          300: '#e2c169',
          400: '#d6ac47',
          500: '#c3953a',
          600: '#a5792e',
        },
        available: '#1f9d55',
        reserved: '#6b7280',
        alert: '#dc2626',
      },
      fontFamily: {
        sans: ['var(--font-manrope)', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
      },
      spacing: {
        'safe-top': 'env(safe-area-inset-top)',
        'safe-bottom': 'env(safe-area-inset-bottom)',
        'safe-left': 'env(safe-area-inset-left)',
        'safe-right': 'env(safe-area-inset-right)',
      },
    },
  },
  plugins: [],
}
