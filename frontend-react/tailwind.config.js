/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        tk: {
          navy: '#0D1530',
          'navy-deep': '#0B1F4D',
          gold: '#E0A800',
          yellow: '#FFC83D',
          cream: '#FFF8EC',
          'cream-soft': '#FFF6D6',
          ink: '#4A5068',
        },
      },
      fontFamily: {
        sans: ['Poppins', 'sans-serif'],
        hand: ['Caveat', 'cursive'],
      },
      boxShadow: {
        'tk-navy': '6px 6px 0 #0D1530',
        'tk-gold': '6px 6px 0 #E0A800',
        'tk-yellow': '6px 6px 0 #FFC83D',
        'tk-btn': '4px 4px 0 #0D1530',
      },
    },
  },
  plugins: [],
};
