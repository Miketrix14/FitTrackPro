/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#6366f1',
        accent: '#22d3ee',
        'app-bg': '#0D1117',
        'card-bg': '#141C2B',
        'card-border': '#1E293B',
        'nav-bg': '#0A0F1A',
        muted: '#64748B',
        subtle: '#475569'
      }
    }
  },
  plugins: []
};
