/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Dark-gray surfaces (not black).
        ink: '#1b1c22', // app background
        panel: '#23252f', // calculator card / display
        keypad: '#2c2e3a', // digit buttons
        // Sezzle brand palette (purple + yellow primary, plus accents).
        brand: {
          purple: '#8c52ff',
          'purple-dark': '#6c34e0',
          yellow: '#ffb020',
          'yellow-dark': '#f59e0b',
          pink: '#ff5c72',
        },
      },
    },
  },
  plugins: [],
}
