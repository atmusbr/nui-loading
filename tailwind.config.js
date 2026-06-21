/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{vue,js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Manrope",
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
          '"Apple Color Emoji"',
          '"Segoe UI Emoji"',
          '"Segoe UI Symbol"',
          '"Noto Color Emoji"',
        ],
      },
      colors: {
        main: "rgb(var(--main) / <alpha-value>)",
        mainText: "rgb(var(--mainText) / <alpha-value>)",
        mainHover: "rgb(var(--mainHover) / <alpha-value>)",
        from: "rgb(var(--from) / <alpha-value>)",
        to: "rgb(var(--to) / <alpha-value>)",
      },
      backgroundImage: {
        // Gradiente vertical da tela de loading (sobe a partir do --from).
        default:
          "linear-gradient(to top, rgb(var(--from) / var(--tw-bg-opacity, 0.8)), rgb(var(--from) / var(--tw-bg-opacity, 0)) 40%)",
        "default-without-progress":
          "linear-gradient(to top, rgb(var(--from) / var(--tw-bg-opacity, 0.8)), rgb(var(--from) / var(--tw-bg-opacity, 0)) 20%)",
      },
      keyframes: {
        dash: {
          "0%": { strokeDasharray: "1, 200", strokeDashoffset: "0" },
          "50%": { strokeDasharray: "89, 200", strokeDashoffset: "-35" },
          "100%": { strokeDasharray: "89, 200", strokeDashoffset: "-124" },
        },
        rotate: {
          "100%": { transform: "rotate(360deg)" },
        },
      },
      animation: {
        dash: "dash 1.75s ease-in-out infinite",
        rotate: "rotate 1.5s linear infinite",
      },
    },
  },
  plugins: [],
};
