/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // ── existing tokens (keep all as-is) ──
        border: 'var(--color-border)',
        input: 'var(--color-input)',
        ring: 'var(--color-ring)',
        background: 'var(--color-background)',
        'background-alt': 'var(--color-background-alt)',
        foreground: 'var(--color-foreground)',
        primary: {
          DEFAULT: 'var(--color-primary)',
          foreground: 'var(--color-primary-foreground)',
        },
        secondary: {
          DEFAULT: 'var(--color-secondary)',
          foreground: 'var(--color-secondary-foreground)',
        },
        accent: {
          DEFAULT: 'var(--color-accent)',
          foreground: 'var(--color-accent-foreground)',
          2: 'var(--color-accent-2)',
        },
        muted: {
          DEFAULT: 'var(--color-muted)',
          foreground: 'var(--color-muted-foreground)',
        },
        card: {
          DEFAULT: 'var(--color-card)',
          foreground: 'var(--color-card-foreground)',
        },
        popover: {
          DEFAULT: 'var(--color-popover)',
          foreground: 'var(--color-popover-foreground)',
        },
        destructive: {
          DEFAULT: 'var(--color-destructive)',
          foreground: 'var(--color-destructive-foreground)',
        },
        success: {
          DEFAULT: 'var(--color-success)',
          foreground: 'var(--color-success-foreground)',
        },
        warning: {
          DEFAULT: 'var(--color-warning)',
          foreground: 'var(--color-warning-foreground)',
        },
        error: {
          DEFAULT: 'var(--color-error)',
          foreground: 'var(--color-error-foreground)',
        },

        // ── ADD: new brand tokens ──
        'forest-mint': 'var(--color-forest-mint)',
        // Literal hex so opacity modifiers such as bg-sea-teal/20 work
        'pearl-black': '#09172B',
        'sea-teal': '#1D9689',
        'aqua-green': '#1DE289',
        'lapis-blue': '#193F75',
        'dodger-blue': '#3588FF',
        'iceberg': 'var(--color-iceberg)',
        'jagged-ice': 'var(--color-jagged-ice)',
        'hawkes-blue': 'var(--color-hawkes-blue)',
        'baby-blue': 'var(--color-baby-blue)',
      },

      // ── REPLACE fontFamily ──
      fontFamily: {
        sans: ['var(--font-sans)', 'Work Sans', 'sans-serif'],
        heading: ['var(--font-heading)', 'Space Grotesk', 'sans-serif'],
        serif: ['var(--font-serif)', 'Marion', 'Playfair Display', 'serif'],
      },

      // ── ADD: gradient backgroundImage tokens ──
      backgroundImage: {
        'gradient-primary': 'var(--gradient-primary)',
        'gradient-teal': 'var(--gradient-teal)',
        'gradient-blue': 'var(--gradient-blue)',
        'gradient-hero': 'var(--gradient-hero)',
        'gradient-card': 'var(--gradient-card)',
      },

      // ── keep borderRadius as-is ──
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 4px)',
        sm: 'calc(var(--radius) - 8px)',
      },
    },
  },
  plugins: [],
}