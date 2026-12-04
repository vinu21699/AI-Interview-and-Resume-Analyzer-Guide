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
        nbYellow: '#ffe17c',
        nbCharcoal: '#171e19',
        nbSage: '#b7c6c2',
        graphite: {
          950: '#111612',
          900: '#171e19',
          850: '#1d2620',
          800: '#272727',
          700: '#353a36',
        },
        brand: {
          50: '#fffbeb',
          100: '#fef3c7',
          500: '#ffe17c',
          600: '#f5d04c',
          700: '#d9b232',
          900: '#171e19',
        }
      },
      fontFamily: {
        sans: ['Satoshi', 'Space Grotesk', 'system-ui', 'sans-serif'],
        display: ['Cabinet Grotesk', 'Space Grotesk', 'system-ui', 'sans-serif'],
        serif: ['Cabinet Grotesk', 'Space Grotesk', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        }
      },
      animation: {
        marquee: 'marquee 28s linear infinite',
      }
    },
  },
  plugins: [],
}
