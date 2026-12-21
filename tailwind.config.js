export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        night: '#050A14', surface: '#0A1322', raised: '#101C32', line: '#1A2A47',
        blue: '#3B82F6', soft: '#7FB0F5', deep: '#1E3A8A', ink: '#E8EEF8', mute: '#8C9BB5',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        serif: ['"Source Serif 4"', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
}
