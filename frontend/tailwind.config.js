/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#fff5f0',
          100: '#ffe6d9',
          500: '#d9481f',
          600: '#b83714',
          700: '#942c11',
        },
      },
    },
  },
  plugins: [],
};
