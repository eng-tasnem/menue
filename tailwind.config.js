/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Cairo', 'Inter', 'system-ui', 'sans-serif'],
        arabic: ['Cairo', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        primary: {
          DEFAULT: 'var(--color-forest)',
          50: '#f5f1e8',
          100: '#ece4d2',
          200: '#ded1b9',
          300: '#d5ad57',
          400: '#c89d42',
          500: '#123d30',
          600: '#0f3328',
          700: '#0b2b22',
          800: '#08221b',
          900: '#061a14',
        },
      },
    },
  },
  plugins: [],
};
