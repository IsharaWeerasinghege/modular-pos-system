/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        pos: {
          navy: '#1B3A5C',
          blue: '#2563A8',
          teal: '#0F7173',
          amber: '#B45309',
          green: '#166534',
          red: '#991B1B',
          gray: '#374151',
        }
      },
    },
  },
  plugins: [],
};