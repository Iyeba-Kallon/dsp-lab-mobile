/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.tsx", "./components/**/*.tsx"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: require("./constants/colors.json"),
      fontFamily: {
        sans: ["IBMPlexSans", "system-ui", "sans-serif"],
        strong: ["IBMPlexSans-SemiBold", "system-ui", "sans-serif"],
        mono: ["IBMPlexMono", "monospace"],
      },
    },
  },
};
