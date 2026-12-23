import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: 'rgb(var(--c-primary) / <alpha-value>)',
        secondary: 'rgb(var(--c-secondary) / <alpha-value>)',
        accent: 'rgb(var(--c-accent) / <alpha-value>)',
        blush: 'rgb(var(--c-blush) / <alpha-value>)',
        gold: 'rgb(var(--c-gold) / <alpha-value>)',
        ivory: 'rgb(var(--c-ivory) / <alpha-value>)',
        ink: '#2A141E',
        'wine-soft': '#5B1733'
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        script: ['"Great Vibes"', 'cursive'],
        hand: ['Caveat', 'cursive'],
        sans: ['Jost', 'ui-sans-serif', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        glow: '0 0 40px rgba(214, 180, 119, 0.25)',
        'glow-rose': '0 0 50px rgba(217, 155, 177, 0.28)',
        card: '0 24px 60px -24px rgba(38, 13, 27, 0.45)',
        paper: '0 18px 45px -18px rgba(67, 13, 37, 0.28)'
      },
      backgroundImage: {
        'wine-radial':
          'radial-gradient(circle at 20% 10%, #5B1733 0%, transparent 45%), radial-gradient(circle at 85% 85%, #3A1022 0%, transparent 55%), linear-gradient(160deg, #260D1B 0%, #430D25 55%, #260D1B 100%)',
        'ivory-fade':
          'radial-gradient(circle at 10% 0%, rgba(244,220,229,0.9) 0%, transparent 45%), radial-gradient(circle at 95% 30%, rgba(214,180,119,0.16) 0%, transparent 40%), linear-gradient(180deg, #FFF7F0 0%, #FFF1E8 100%)'
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' }
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' }
        },
        twinkle: {
          '0%, 100%': { opacity: '0.3' },
          '50%': { opacity: '1' }
        }
      },
      animation: {
        shimmer: 'shimmer 3s linear infinite',
        float: 'float 6s ease-in-out infinite',
        twinkle: 'twinkle 2.5s ease-in-out infinite'
      }
    }
  },
  plugins: []
} satisfies Config;
