/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        panel: '#1b1d23',
        keypad: '#22252d',
      },
    },
  },
  plugins: [],
}
