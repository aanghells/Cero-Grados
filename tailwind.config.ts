import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        cero: {
          bg: '#050507',
          surface: '#111114',
          border: '#222227',
          text: '#F5F5F7',
          muted: '#86868B',
          cyan: '#00D1FF',
          cherry: '#FF2E5B',
        },
      },
      fontFamily: {
        sans: [
          '"Plus Jakarta Sans"',
          '"Inter"',
          '-apple-system',
          'BlinkMacSystemFont',
          '"SF Pro Display"',
          '"Segoe UI"',
          'Roboto',
          'sans-serif',
        ],
      },
      letterSpacing: {
        apple: '-0.035em',
        'apple-hero': '-0.05em',
      },
    },
  },
  plugins: [],
};

export default config;
