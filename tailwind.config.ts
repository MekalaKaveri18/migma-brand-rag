import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        base: {
          DEFAULT: '#0E0E10',
          raised: '#17171A',
          overlay: '#1E1E22',
        },
        border: {
          DEFAULT: '#2A2A2E',
          strong: '#3A3A40',
        },
        ink: {
          DEFAULT: '#F2F1ED',
          muted: '#9C9A94',
          faint: '#6B6A66',
        },
        signal: {
          DEFAULT: '#7C6FEF', // retrieval / AI accent
          soft: '#7C6FEF1A',
        },
        match: {
          DEFAULT: '#E8A33D', // "on-brand match" accent
          soft: '#E8A33D1A',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'sans-serif'],
        body: ['var(--font-body)', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      borderRadius: {
        card: '12px',
      },
    },
  },
  plugins: [],
};

export default config;
