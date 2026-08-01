/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        swiggy: {
          orange: '#FC8019',
          darkOrange: '#E26B07',
          lightOrange: '#FFF3EB',
        },
        zomato: {
          red: '#E23744',
          darkRed: '#CB202D',
        },
        blinkit: {
          yellow: '#F7C627',
          green: '#0C831F',
        },
        brand: {
          red: '#E11D48',
          yellow: '#F59E0B',
          dark: '#0F172A',
          light: '#F8FAFC'
        }
      },
      boxShadow: {
        'swiggy': '0 8px 30px rgba(252, 128, 25, 0.15)',
        'glow': '0 0 25px rgba(225, 29, 72, 0.25)',
        'glass': '0 8px 32px 0 rgba(31, 38, 135, 0.07)',
      }
    },
  },
  plugins: [],
}
