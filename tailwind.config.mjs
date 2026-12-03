import tailwindcssAnimate from 'tailwindcss-animate'
import typography from '@tailwindcss/typography'

/** @type {import('tailwindcss').Config} */
const config = {
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  darkMode: ['selector', '[data-theme="dark"]'],
  plugins: [tailwindcssAnimate, typography],
  prefix: '',
  safelist: [
    'lg:col-span-4',
    'lg:col-span-6',
    'lg:col-span-8',
    'lg:col-span-12',
    'border-border',
    'bg-card',
    'border-error',
    'bg-error/30',
    'border-success',
    'bg-success/30',
    'border-warning',
    'bg-warning/30',
  ],
  theme: {
    container: {
      center: true,
      // One narrow column for the whole site (42rem of text at md and up).
      padding: {
        DEFAULT: '1.25rem',
        md: '2rem',
      },
      screens: {
        md: '46rem',
      },
    },
    extend: {
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        'fade-up': 'fade-up 0.6s ease-out forwards',
        'fade-in': 'fade-in 0.5s ease-out forwards',
        'slide-up': 'slide-up 0.5s ease-out forwards',
        'reveal': 'reveal 0.8s ease-out forwards',
        'typewriter': 'typewriter 0.05s steps(1) forwards',
      },
      borderRadius: {
        sm: '2px',
        md: '2px',
        lg: '2px',
        xl: '2px',
        '2xl': '2px',
        arch: '2px',
      },
      borderWidth: {
        hair: '1px',
        thin: '1.5px',
        stamp: '2.5px',
      },
      // Flat: no shadows anywhere.
      boxShadow: {
        xs: 'none',
        sm: 'none',
        md: 'none',
        lg: 'none',
        xl: 'none',
        'inset-press': 'none',
      },
      colors: {
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        background: 'hsl(var(--background))',
        border: 'hsl(var(--border))',
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        foreground: 'hsl(var(--foreground))',
        highlight: 'hsl(var(--highlight))',
        input: 'hsl(var(--input))',
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        ring: 'hsl(var(--ring))',
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        success: 'hsl(var(--success))',
        error: 'hsl(var(--error))',
        warning: 'hsl(var(--warning))',
        // Previous design's named palette, remapped to neutrals so any block
        // that still references it renders in ink and paper.
        paper: '#FBFAF7',
        oat: { 50: '#FBFAF7', 100: '#F3F1EC', 200: '#E7E4DE', 300: '#D6D2CA' },
        sepia: {
          400: '#9B978F',
          500: '#827D74',
          600: '#6F6A62',
          700: '#3D3A35',
          800: '#2A2824',
          900: '#1F1D1A',
        },
        clay: {
          100: '#F3F1EC',
          200: '#E7E4DE',
          300: '#D6D2CA',
          400: '#6F6A62',
          500: '#1F1D1A',
          600: '#1F1D1A',
          700: '#1F1D1A',
        },
        gold: { 200: '#F3F1EC', 300: '#E7E4DE', 400: '#9B978F', 500: '#6F6A62', 600: '#3D3A35' },
        moss: {
          200: '#F3F1EC',
          300: '#E7E4DE',
          400: '#9B978F',
          500: '#6F6A62',
          600: '#3D3A35',
          700: '#2A2824',
        },
        denim: {
          200: '#F3F1EC',
          300: '#E7E4DE',
          400: '#9B978F',
          500: '#6F6A62',
          600: '#3D3A35',
          700: '#2A2824',
        },
        rose: { 300: '#E7E4DE', 400: '#9B978F' },
        sky: {
          100: '#F3F1EC',
          200: '#F3F1EC',
          400: '#9B978F',
          500: '#6F6A62',
          600: '#3D3A35',
          900: '#2A2824',
        },
      },
      fontFamily: {
        // One typeface. `mono` and `display` alias it so older markup matches.
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
        sans: ['var(--font-serif)', 'Georgia', 'serif'],
        display: ['var(--font-serif)', 'Georgia', 'serif'],
        mono: ['var(--font-serif)', 'Georgia', 'serif'],
      },
      fontSize: {
        '2xs': ['0.8125rem', { lineHeight: '1.4' }],
        'display-xl': ['2rem', { lineHeight: '1.2', letterSpacing: '-0.01em' }],
        'display-lg': ['2rem', { lineHeight: '1.2', letterSpacing: '-0.01em' }],
        'display-md': ['1.5rem', { lineHeight: '1.25', letterSpacing: '-0.01em' }],
        'display-sm': ['1.25rem', { lineHeight: '1.3', letterSpacing: '0' }],
        'label': ['0.875rem', { lineHeight: '1.4', letterSpacing: '0' }],
        'label-sm': ['0.8125rem', { lineHeight: '1.4', letterSpacing: '0' }],
      },
      keyframes: {
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' },
        },
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(20px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'slide-up': {
          from: { transform: 'translateY(100%)' },
          to: { transform: 'translateY(0)' },
        },
        'reveal': {
          from: { opacity: '0', transform: 'translateY(30px) scale(0.98)' },
          to: { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        'typewriter': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
      },
      letterSpacing: {
        display: '-0.01em',
        label: '0',
      },
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem',
      },
      transitionDuration: {
        fast: '140ms',
        base: '260ms',
        slow: '480ms',
      },
      transitionTimingFunction: {
        'teb-out': 'cubic-bezier(0.22, 0.7, 0.3, 1)',
        'teb-inout': 'cubic-bezier(0.6, 0, 0.3, 1)',
      },
      typography: () => ({
        DEFAULT: {
          css: [
            {
              '--tw-prose-body': 'hsl(var(--foreground))',
              '--tw-prose-headings': 'hsl(var(--foreground))',
              '--tw-prose-links': 'hsl(var(--foreground))',
              '--tw-prose-bold': 'hsl(var(--foreground))',
              '--tw-prose-bullets': 'hsl(var(--muted-foreground))',
              '--tw-prose-quotes': 'hsl(var(--foreground))',
              '--tw-prose-hr': 'hsl(var(--border))',
              maxWidth: 'none',
              h1: { fontWeight: '500', letterSpacing: '-0.01em', lineHeight: '1.2' },
              h2: { fontWeight: '500', letterSpacing: '-0.01em', lineHeight: '1.3' },
              h3: { fontWeight: '500' },
              h4: { fontWeight: '500' },
              strong: { fontWeight: '600' },
              blockquote: {
                fontStyle: 'italic',
                fontWeight: '400',
                borderLeftColor: 'hsl(var(--border))',
                borderLeftWidth: '1px',
              },
              'blockquote p:first-of-type::before': { content: 'none' },
              'blockquote p:last-of-type::after': { content: 'none' },
              a: {
                fontWeight: '400',
                textDecorationThickness: '1px',
                textUnderlineOffset: '0.2em',
                '&:hover': { color: 'hsl(var(--muted-foreground))' },
              },
            },
          ],
        },
        base: {
          css: [{ fontSize: '1.0625rem', h1: { fontSize: '2rem' }, h2: { fontSize: '1.25rem' } }],
        },
        md: {
          css: [{ fontSize: '1.0625rem', h1: { fontSize: '2rem' }, h2: { fontSize: '1.25rem' } }],
        },
      }),
    },
  },
}

export default config
