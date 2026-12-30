/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        body: ['var(--font-body)', 'system-ui', 'sans-serif'],
      },
      colors: {
        app: {
          bg: 'var(--bg)',
          surface: 'var(--surface)',
          surfaceAlt: 'var(--surface-alt)',
          text: 'var(--text)',
          muted: 'var(--text-muted)',
          border: 'var(--border)',
          accent: 'var(--accent)',
          accentHover: 'var(--accent-hover)',
          accentSoft: 'var(--accent-soft)',
          secondary: 'var(--secondary)',
          danger: 'var(--danger)',
        },
      },
      boxShadow: {
        paper: '0 10px 30px -12px var(--shadow-color)',
        sticker: '0 4px 10px rgba(0, 0, 0, 0.16), 0 1px 2px rgba(0, 0, 0, 0.12)',
      },
    },
  },
  plugins: [],
};
