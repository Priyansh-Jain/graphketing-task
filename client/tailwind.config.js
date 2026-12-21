import colors from 'tailwindcss/colors';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      // One place to change the accent colour of the whole app.
      colors: { brand: colors.indigo },
    },
  },
  plugins: [],
};
