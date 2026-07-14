/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: ['selector', '[data-theme="dark"]'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'Noto Sans Arabic', 'sans-serif'],
        heading: ['Outfit', 'Noto Sans Arabic', 'sans-serif'],
      },
      colors: {
        primary: {
          DEFAULT: '#F97316',
          dark: '#EA580C',
          light: '#FB923C',
        },
        accent: {
          DEFAULT: '#0EA5E9',
          dark: '#0284C7',
        },
      },
    },
  },
  plugins: [],
}
