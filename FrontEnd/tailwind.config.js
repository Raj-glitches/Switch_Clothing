/** @type {import('tailwindcss').Config} */
import forms from '@tailwindcss/forms'

export default {
  darkMode: ['class'],
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}',
    './src/**/*.css',

  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f5f7ff',
          100: '#e9efff',
          200: '#d1dbff',
          300: '#b2c3ff',
          400: '#869bff',
          500: '#6a7dff',
          600: '#4e62e6',
          700: '#3c4fb0',
          800: '#2b357c',
          900: '#1b234d',
        },
      },
      boxShadow: {
        glass: '0 10px 30px rgba(0, 0, 0, 0.18)',
      },
      backdropBlur: {
        18: '18px',
      },
    },
  },
  plugins: [forms],
}


