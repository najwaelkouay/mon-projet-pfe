/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      colors: {
        'umnia-navy': '#003366',
        'umnia-gold': '#C5A059',
        'umnia-yellow': '#FFCC00',
        'umnia-bg': '#F9F9F9',
      }
    },
  },
  plugins: [],
}
