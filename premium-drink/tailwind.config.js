/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px) scale(1)" },
          "50%": { transform: "translateY(-25px) scale(1.03)" },
        },
        bubble: {
          "0%": { transform: "translate(0px, 0px) scale(1)" },
          "25%": { transform: "translate(50px, -30px) scale(1.05)" },
          "50%": { transform: "translate(-30px, -60px) scale(0.95)" },
          "75%": { transform: "translate(-60px, -20px) scale(1.02)" },
          "100%": { transform: "translate(0px, 0px) scale(1)" },
        },
      },
      animation: {
        float: "float 6s ease-in-out infinite",
        bubble: "bubble 8s ease-in-out infinite",
      },
    },
  },
  plugins: [],
}
