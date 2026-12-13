/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        rosebrand: {
          50: '#FDF2F7',
          100: '#FCE7F1',
          200: '#FAD0E3',
          300: '#F6AACB',
          400: '#EF75A8',
          500: '#E54B8B',
          600: '#D63378',
          700: '#B82361',
          800: '#981F51',
          900: '#7F1E46',
        },
        surface: {
          canvas: '#FAF7F9',
          muted: '#F3F4F6',
          card: '#FFFFFF',
          pink: '#FFF5F9',
        },
      },
      fontFamily: {
        sans: [
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          '"Noto Sans"',
          '"Noto Sans Devanagari"',
          '"Noto Sans Kannada"',
          'sans-serif',
        ],
      },
      boxShadow: {
        card: '0 2px 12px -2px rgba(214, 51, 120, 0.06), 0 1px 3px 0 rgba(17, 24, 39, 0.04)',
        soft: '0 8px 24px -6px rgba(214, 51, 120, 0.14)',
      },
    },
  },
  plugins: [],
};

