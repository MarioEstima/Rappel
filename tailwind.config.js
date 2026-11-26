/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './components/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#172A46', 50: '#E9EDF3', 100: '#D2DAE7', 200: '#A6B5CF', 300: '#7A91B7', 400: '#4E6C9F', 500: '#172A46', 600: '#13243B', 700: '#0F1E30', 800: '#0B1725', 900: '#07101A', 950: '#03080D' },
        secondary: { DEFAULT: '#4C7DFF', 50: '#EEF3FE', 100: '#DCE7FD', 200: '#B9CFFC', 300: '#96B7FA', 400: '#739FF8', 500: '#4C7DFF', 600: '#245CE0', 700: '#1B47B3', 800: '#133386', 900: '#0B1F59', 950: '#06102D' },
        tertiary: { DEFAULT: '#9FE8F4', 50: '#F2FCFD', 100: '#E5F8FB', 200: '#CBF1F7', 300: '#B9ECF5', 400: '#AEE9F4', 500: '#9FE8F4', 600: '#6CCBDB', 700: '#3CA4B8', 800: '#267182', 900: '#16424C', 950: '#0B252B' },
        neutral: { DEFAULT: '#929BA9', 50: '#F5F6F7', 100: '#EBEDEF', 200: '#D7DADF', 300: '#B7BDC6', 400: '#A4ABB7', 500: '#929BA9', 600: '#6E7785', 700: '#515967', 800: '#363D49', 900: '#202630', 950: '#10141A' },
        background: '#111827', surface: '#151F2D', 'surface-elevated': '#202B3B', text: '#F5F7FA', 'text-muted': '#8391A5', 'accent-yellow': '#FFF36B', danger: '#FFB4AB', success: '#9FE8F4',
      },
      fontFamily: { regular: ['Manrope_400Regular'], medium: ['Manrope_500Medium'], semibold: ['Manrope_600SemiBold'], bold: ['Manrope_700Bold'], extrabold: ['Manrope_800ExtraBold'] },
      fontSize: { xs: ['12px', '18px'], sm: ['14px', '20px'], base: ['16px', '24px'], lg: ['18px', '26px'], xl: ['20px', '28px'], '2xl': ['24px', '32px'], '3xl': ['30px', '40px'], '4xl': ['36px', '47px'] },
    },
  },
  plugins: [],
};
