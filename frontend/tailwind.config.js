/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Semantic surfaces/text driven by CSS variables (see index.css), so a
        // single set of component classes serves both light and dark themes.
        surface: 'rgb(var(--surface) / <alpha-value>)',
        card: 'rgb(var(--card) / <alpha-value>)',
        key: 'rgb(var(--key) / <alpha-value>)',
        'key-hover': 'rgb(var(--key-hover) / <alpha-value>)',
        content: 'rgb(var(--content) / <alpha-value>)',
        muted: 'rgb(var(--muted) / <alpha-value>)',
        // Sezzle brand palette — constant across themes.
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
