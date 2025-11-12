/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'brand-primary': 'var(--color-primary)',
        'brand-secondary': 'var(--color-secondary)',
        'brand-accent': 'var(--color-accent)',
        'brand-bg': 'var(--color-bg)',
        'brand-bg-light': 'var(--color-bg-light)',
        'brand-text': 'var(--color-text)',
        'brand-text-muted': 'var(--color-text-muted)',
      },
      keyframes: {
        'modal-in': {
          '0%': { opacity: '0', transform: 'translate(-50%, -50%) scale(0.95)' },
          '100%': { opacity: '1', transform: 'translate(-50%, -50%) scale(1)' },
        },
        'overlay-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        }
      },
      animation: {
        'modal-in': 'modal-in 0.2s ease-out forwards',
        'overlay-in': 'overlay-in 0.2s ease-out forwards',
      }
    },
  },
  plugins: [],
}