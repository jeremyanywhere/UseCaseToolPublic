/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{ts,tsx,js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        'winwaiv-teal': '#0f8fb8',
        'winwaiv-teal-light': '#dff1f7',
        'winwaiv-gray': '#1b2a2f',
      },
      fontFamily: {
        display: ['"Comfortaa"', 'system-ui', 'sans-serif'],
        sans: ['"Comfortaa"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        input: '0 0 0 1px rgba(15, 143, 184, 0.3), 0 10px 20px rgba(15, 143, 184, 0.08)',
      },
    },
  },
  plugins: [],
}
