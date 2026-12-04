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
        cream: '#FDFCF8',
        sage: '#E8EFE8',
        lavender: '#EDE8DF',
        coral: '#C9B393',
        softBlack: '#292524',
        softMuted: '#57534E',
      },
      fontFamily: {
        sans: ['Outfit', 'system-ui', 'sans-serif'],
        display: ['Outfit', 'system-ui', 'sans-serif'],
        handwriting: ['"Reenie Beanie"', 'cursive'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        soft: '0 4px 20px -2px rgba(0, 0, 0, 0.05)',
        softLg: '0 14px 36px -6px rgba(41, 37, 36, 0.08)',
      },
      keyframes: {
        floatBlob: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        floatBlobAlt: {
          '0%, 100%': { transform: 'translateY(-6px)' },
          '50%': { transform: 'translateY(10px)' },
        },
      },
      animation: {
        floatBlob: 'floatBlob 6s ease-in-out infinite',
        floatBlobAlt: 'floatBlobAlt 6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
