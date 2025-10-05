/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#a9060a",
          light: "#f27b66",
          dark: "#7f0505",
          50: "#f9e2e1",
          100: "#f4b6b3",
          200: "#ee8883",
          300: "#e55c53",
          400: "#d33124",
          500: "#a9060a",
          600: "#800404",
          700: "#6e0303",
          800: "#5b0202",
          900: "#490101",
        },
        secondary: {
          DEFAULT: "#ecbc40",
          light: "#f8d66c",
          dark: "#c39a2b",
          50: "#fef7d2",
          100: "#fef0a7",
          200: "#fde572",
          300: "#fcd63d",
          400: "#fcc214",
          500: "#ecbc40",
          600: "#c39a2b",
          700: "#9f7a23",
          800: "#8c661c",
          900: "#7a5517",
        },
        accent: "#f59e0b",
        success: { 
          DEFAULT: "#16a34a", 
          light: "#E9F5EB", 
          dark: "#259C35" 
        },
        danger: { 
          DEFAULT: "#ef4444", 
          light: "#fee2e2", 
          dark: "#b91c1c" 
        },
        warning: "#f59e0b",
        error: "#ef4444",
        info: "#3b82f6",
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      lineHeight: {
        body: '1.5',
        heading: '1.2',
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
  ],
}