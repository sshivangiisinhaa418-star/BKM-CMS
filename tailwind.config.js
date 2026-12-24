/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        navy: {
          950: '#060F1D',
          900: '#0B182E',
          800: '#122544',
          700: '#1B355F',
          600: '#27497E',
          500: '#3560A3',
        },
        brand: {
          50: '#EEF5FF',
          100: '#DCEAFE',
          200: '#BFD8FD',
          300: '#92BCFA',
          400: '#5D96F5',
          500: '#2563EB',
          600: '#1D4ED8',
          700: '#1E40AF',
          900: '#142B6E',
        },
        gold: {
          50: '#FDF8EC',
          100: '#FAEDD0',
          200: '#F4D89B',
          400: '#E5AE3C',
          500: '#C98F1E',
          600: '#A67213',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(11, 24, 46, 0.04), 0 1px 3px rgba(11, 24, 46, 0.03)',
        'card-hover': '0 10px 26px -10px rgba(11, 24, 46, 0.12), 0 2px 6px rgba(11, 24, 46, 0.04)',
        panel: '0 8px 28px -8px rgba(11, 24, 46, 0.14)',
        glow: '0 6px 20px -6px rgba(37, 99, 235, 0.5)',
        'glow-emerald': '0 6px 18px -6px rgba(5, 150, 105, 0.45)',
      },
    },
  },
  plugins: [],
};
