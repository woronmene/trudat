const { woolbrookTheme } = require('./src/styles/woolbrook-theme');

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: woolbrookTheme.colors.brand,
        background: woolbrookTheme.colors.background,
        text: woolbrookTheme.colors.text,
        ui: woolbrookTheme.colors.ui,
        status: woolbrookTheme.colors.status,
        pollOptions: woolbrookTheme.colors.pollOptions,
      },
      fontFamily: woolbrookTheme.typography.fontFamily,
      fontSize: woolbrookTheme.typography.fontSize,
      fontWeight: woolbrookTheme.typography.fontWeight,
      spacing: woolbrookTheme.spacing,
      borderRadius: woolbrookTheme.borderRadius,
      boxShadow: woolbrookTheme.boxShadow,
      transitionTimingFunction: {
        DEFAULT: woolbrookTheme.transition.default,
        fast: woolbrookTheme.transition.fast,
        slow: woolbrookTheme.transition.slow,
      },
    },
  },
  plugins: [],
}; 