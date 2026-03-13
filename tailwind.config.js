/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}"
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: '#2196f3', // Blue for delivery agents
        secondary: '#64b5f6',
        bgDark: '#0a0a0b',
        bgCard: '#141416',
        textLight: '#ffffff',
        textMuted: '#a1a1aa',
        borderDark: '#27272a'
      }
    },
  },
  plugins: [],
}
