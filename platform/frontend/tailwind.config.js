/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        neon: {
          cyan: "#00f5d4",
          magenta: "#f72585",
          lime: "#a3e635",
        },
      },
      boxShadow: {
        neon: "0 0 25px rgba(0, 245, 212, 0.35)",
      },
    },
  },
  plugins: [],
};
