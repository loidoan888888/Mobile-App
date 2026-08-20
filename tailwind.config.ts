import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#1f4e5f",
          light: "#e8f0f2",
        },
      },
    },
  },
  plugins: [],
};
export default config;
