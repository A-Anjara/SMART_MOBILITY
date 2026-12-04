/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./src/app/**/*.{js,jsx,ts,tsx}",
    "./src/components/**/*.{js,jsx,ts,tsx}",
  ],

  presets: [require("nativewind/preset")],

  theme: {
    extend: {
      colors: {
        cream: "#F8F5E9",
        brand: "#F9DF35",
        ink: "#30343B",
        muted: "#858585",
        surface: "#FFFFFF",
      },
    },
  },

  plugins: [],
};
