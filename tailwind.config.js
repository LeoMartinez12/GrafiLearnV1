/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Nunito"', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'Fira Code', 'Consolas', 'monospace'],
      },
      colors: {
        brand: {
          DEFAULT: '#A50076',
          hover: '#8C0064',
          ledge: '#700050',
          tint: '#FDF2F8',
        },
        charcoal: '#333333',
        surface: '#F7F7F7',
      },
    },
  },
  plugins: [],
}
