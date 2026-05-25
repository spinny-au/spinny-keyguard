import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        panel: '#111318',
        ink: '#edf0f7',
        muted: '#8d96a8',
        line: '#242833',
        good: '#51d88a',
        warn: '#f6c35b',
        bad: '#f46d75'
      }
    },
  },
  plugins: [],
} satisfies Config
