/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./public/index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        'court-blue': '#1e3a8a',
        'court-gold': '#b58900',
      },
      fontFamily: {
        legal: ['"Times New Roman"', 'serif'],
      },
    },
  },
  plugins: [require('@tailwindcss/forms')],
};
