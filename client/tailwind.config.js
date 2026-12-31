/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // AMBRA editorial palette
        cream: {
          DEFAULT: '#FAF8F5',
          light: '#FCFBF9',
          deep: '#F2EDE5',
        },
        burgundy: {
          DEFAULT: '#7A1C1C',
          dark: '#5C1313',
          soft: '#F3E6E3',
        },
        ink: {
          DEFAULT: '#181615',
          muted: '#6B645D',
          soft: '#9A938C',
        },
        hairline: '#E5DFD5',
        gold: {
          DEFAULT: '#B08D57',
          soft: '#E9DCC7',
        },
        // Status accents tuned for the warm paper background
        sage: {
          DEFAULT: '#3F6B4F',
          soft: '#E8F0EA',
        },
        amber: {
          DEFAULT: '#A86A1D',
          soft: '#F8EEDF',
        },
        crimson: {
          DEFAULT: '#A12626',
          soft: '#F8E7E5',
        },
      },
      fontFamily: {
        display: ['Anton', 'Impact', 'Haettenschweiler', '"Arial Narrow Bold"', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      boxShadow: {
        card: '0 18px 45px -28px rgba(24, 22, 21, 0.28)',
        editorial: '0 32px 80px -36px rgba(24, 22, 21, 0.35)',
        lift: '0 22px 50px -24px rgba(122, 28, 28, 0.35)',
      },
      letterSpacing: {
        editorial: '0.32em',
      },
      borderRadius: {
        '4xl': '2rem',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.5s ease-out both',
        shimmer: 'shimmer 1.6s infinite',
      },
    },
  },
  plugins: [],
};
