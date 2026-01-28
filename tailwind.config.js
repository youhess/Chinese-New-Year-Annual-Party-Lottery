/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        cny: {
          dark: "#8B0000",
          red: "#E60012",
          gold: "#FFD700",
          "gold-light": "#FFF8D6",
          "gold-dark": "#B8860B",
        },
      },
      fontFamily: {
        serif: ['"Noto Serif SC"', "serif"],
      },
      backgroundImage: {
        "red-radial":
          "radial-gradient(circle at center, var(--tw-gradient-stops))",
      },
    },
  },
  plugins: [],
};
