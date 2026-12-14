/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        espresso: '#30211B',
        coffee: '#75533C',
        cream: '#F5EFE6',
        gold: '#C2A477',
        beige: '#E7D8C5',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', '"Playfair Display"', 'Georgia', 'serif'],
        display: ['"Playfair Display"', '"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Poppins"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        editorial: '0 18px 45px -20px rgba(48, 33, 27, 0.22)',
        card: '0 10px 30px -15px rgba(48, 33, 27, 0.14)',
      },
    },
  },
  plugins: [],
};
