/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          50: '#f5f7f7',
          100: '#e6ebea',
          200: '#cdd8d6',
          300: '#a9bcb8',
          400: '#7d9a95',
          500: '#5e7e78',
          600: '#49655f',
          700: '#3c524e',
          800: '#334440',
          900: '#2d3b38',
          950: '#12201e',
        },
        siva: {
          50: '#ecfdf8',
          100: '#d1faee',
          200: '#a7f3df',
          300: '#6ee7cc',
          400: '#34d3b4',
          500: '#10b99b',
          600: '#07957e',
          700: '#087766',
          800: '#0b5f53',
          900: '#0b4e45',
          950: '#032f2b'
        },
        sand: {
          50: '#fdfcf9',
          100: '#faf6ed',
          200: '#f2e7d4'
        }
      },
      boxShadow: {
        card: '0 1px 2px rgba(15, 23, 42, 0.04), 0 12px 32px rgba(15, 23, 42, 0.06)',
        lift: '0 18px 45px rgba(3, 47, 43, 0.13)'
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif']
      }
    },
  },
  plugins: [],
}
