/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        clarix: {
          bg: '#0a0a0a',
          panel: '#111111',
          border: '#222222',
          accent: '#7c3aed'
        }
      }
    }
  },
  plugins: []
};
