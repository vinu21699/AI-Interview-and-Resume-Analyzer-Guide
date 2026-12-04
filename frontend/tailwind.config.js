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
        labelGround: '#0A0C0E',
        labelSurface: '#101317',
        bone: '#EDE7DC',
        boneMuted: '#9EA5A8',
        stoneMuted: '#6C7378',
        labelAmber: '#E8913C',
        labelTeal: '#2E6B72',
      },
      fontFamily: {
        sans: ['Sora', 'system-ui', 'sans-serif'],
        display: ['Syne', 'system-ui', 'sans-serif'],
        serif: ['Syne', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      }
    },
  },
  plugins: [],
}
