import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: {
          950: '#08090b',
          900: '#0d0f13',
          850: '#12151b',
          800: '#171b22',
          700: '#232833',
          600: '#323948',
        },
        epaper: {
          50: '#f7f6f1',
          100: '#eceae1',
          200: '#dcd9cd',
          300: '#c2beb0',
          900: '#141513',
        },
        signal: {
          green: '#34d399',
          amber: '#f59e0b',
          red: '#f87171',
          cyan: '#38bdf8',
        },
      },
      fontFamily: {
        sans: [
          '"Space Grotesk"',
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'sans-serif',
        ],
        mono: [
          '"JetBrains Mono"',
          '"Cascadia Code"',
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'monospace',
        ],
      },
      boxShadow: {
        bezel: '0 24px 64px -16px rgba(0, 0, 0, 0.78), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
        epaper: 'inset 0 2px 8px rgba(0, 0, 0, 0.24), 0 0 0 1px rgba(20, 21, 19, 0.9)',
      },
    },
  },
  plugins: [],
};

export default config;
