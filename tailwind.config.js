/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      fontFamily: {
        pretendard: ['Pretendard'],
        'pretendard-bold': ['PretendardBold'],
      },
      colors: {
        'background-dark': '#0B0F19',
        'accent-blue': '#00F0FF',
        'accent-pink': '#FF69B4',
        'accent-green': '#00FF7F',
      }
    },
  },
  plugins: [],
}
