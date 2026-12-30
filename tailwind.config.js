/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#F8F4EC',
        ivory: '#FDFBF7',
        champagne: '#D4B483',
        gold: {
          light: '#E8D5B0',
          DEFAULT: '#C9A46B',
          deep: '#9A7843',
        },
        umber: '#6B5642',
        espresso: '#2C221B',
        blush: {
          light: '#F4E5E2',
          DEFAULT: '#E3C2BC',
          deep: '#B88B84',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        display: ['"Cinzel"', '"Cormorant Garamond"', 'serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        museum: '0 20px 60px rgba(44, 34, 27, 0.16), 0 4px 16px rgba(44, 34, 27, 0.08)',
        gold: '0 0 32px rgba(212, 180, 131, 0.35)',
      },
    },
  },
  plugins: [],
};
