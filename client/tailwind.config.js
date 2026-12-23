/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#F3F0FF',
          100: '#E5DEFF',
          200: '#CFC2FF',
          300: '#B099FF',
          400: '#8966FF',
          500: '#5B3CE6',
          600: '#4F35D6',
          700: '#4128B8',
          800: '#352294',
          900: '#1D1B4B',
          950: '#141238',
        },
        navy: {
          800: '#1E1D4B',
          900: '#16163B',
          950: '#11102E',
        },
      },
      boxShadow: {
        card: '0 4px 20px -2px rgba(22, 22, 59, 0.06)',
        soft: '0 10px 30px -5px rgba(79, 53, 214, 0.14)',
      },
    },
  },
  plugins: [],
};
