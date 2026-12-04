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
        obsidian: '#0B0E14',
        gunmetal: '#131822',
        steelCard: '#1A2130',
        cobalt: '#3B82F6',
        tacticalGreen: '#10B981',
        chalk: '#F8FAFC',
        slateMuted: '#94A3B8',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        exec: '0 8px 28px -4px rgba(0, 0, 0, 0.55)',
      }
    },
  },
  plugins: [],
}
