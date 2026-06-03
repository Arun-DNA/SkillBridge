/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        syne: ['Syne', 'sans-serif'],
        dm: ['DM Sans', 'sans-serif'],
      },
      colors: {
        bg: {
          primary: '#0b0e14',
          secondary: '#131720',
          tertiary: '#1a2030',
          quad: '#212840',
        },
        surface: {
          DEFAULT: '#1e2438',
          2: '#252d45',
        },
        accent: {
          DEFAULT: '#6c63ff',
          light: '#9d97ff',
        },
        brand: {
          gold: '#f5c542',
          teal: '#2dd4b0',
          coral: '#ff6b72',
          pink: '#e879a8',
          green: '#4ade80',
        },
      },
    },
  },
  plugins: [],
}
