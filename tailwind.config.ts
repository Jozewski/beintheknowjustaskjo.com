import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        teal: {
          50:  '#E1F5EE',
          100: '#C3EBE0',
          200: '#9FE1CB',
          300: '#6FD0B1',
          400: '#1D9E75',
          500: '#18886A',
          600: '#0F6E56',
          700: '#0C5845',
          800: '#085041',
          900: '#063D32',
        },
        navy: {
          900: '#060C18',
          800: '#0A1628',
          700: '#0F2040',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Courier New', 'monospace'],
      },
      borderRadius: {
        sm:   '8px',
        md:   '12px',
        lg:   '16px',
        xl:   '24px',
        pill: '999px',
      },
      animation: {
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'dot-bounce': 'dotBounce 0.6s ease-in-out infinite',
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(29, 158, 117, 0.4)' },
          '50%':      { boxShadow: '0 0 0 8px rgba(29, 158, 117, 0)' },
        },
        dotBounce: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%':      { transform: 'translateY(-4px)' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
