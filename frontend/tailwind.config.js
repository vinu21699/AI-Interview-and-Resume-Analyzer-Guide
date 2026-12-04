/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        graphite: {
          950: '#0f0f10',
          900: '#141415',
          850: '#19191b',
          800: '#232325',
          700: '#2c2c30',
        },
        brand: {
          50: '#f0fdf4',
          100: '#dcfce7',
          500: '#10b981',
          600: '#059669',
          700: '#047857',
          900: '#064e3b',
        }
      },
      fontFamily: {
        sans: ['IBM Plex Sans', 'Manrope', 'system-ui', 'sans-serif'],
        display: ['IBM Plex Mono', 'monospace'],
        mono: ['IBM Plex Mono', 'Geist Mono', 'ui-monospace', 'monospace'],
      }
    },
  },
  plugins: [],
}
