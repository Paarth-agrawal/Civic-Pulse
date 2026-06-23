/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#1B1F1C",
        paper: "#F5F2E8",
        paper2: "#ECE7D8",
        hazard: "#E8542C",
        hazardDark: "#C5421F",
        resolved: "#3D7A5C",
        municipal: "#2A4D6E",
        amber: "#C9A227",
        line: "#D8D2BE",
      },
      fontFamily: {
        display: ["Oswald", "sans-serif"],
        body: ["Inter", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      keyframes: {
        stamp: {
          "0%": { transform: "scale(2.2) rotate(-18deg)", opacity: "0" },
          "60%": { transform: "scale(0.9) rotate(-8deg)", opacity: "1" },
          "100%": { transform: "scale(1) rotate(-8deg)", opacity: "1" },
        },
        riseIn: {
          "0%": { transform: "translateY(8px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
      },
      animation: {
        stamp: "stamp 0.4s cubic-bezier(.2,1.4,.4,1) forwards",
        riseIn: "riseIn 0.35s ease-out forwards",
      },
    },
  },
  plugins: [],
};
