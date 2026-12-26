/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    container: {
      center: true,
      padding: '1.25rem',
      screens: {
        '2xl': '1320px',
      },
    },
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: '#0E6A79',
          dark: '#0A525E',
          light: '#E6F3F5',
          foreground: '#FFFFFF',
        },
        secondary: {
          DEFAULT: '#0B3F2B',
          light: '#E7F2EC',
          foreground: '#FFFFFF',
        },
        amberbrand: {
          DEFAULT: '#E18F2E',
          dark: '#C96912',
          light: '#FDF4E7',
          border: '#F2D2A3',
        },
        aqua: {
          DEFAULT: '#57E5DD',
          dark: '#1C9FA8',
          light: '#E6FAF9',
        },
        leaf: {
          DEFAULT: '#64B13D',
          light: '#EEF7E9',
        },
        emergency: {
          DEFAULT: '#DC3545',
          light: '#FDECEC',
          foreground: '#FFFFFF',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          muted: '#F4F8F8',
          subtle: '#EAF2F3',
        },
        ink: {
          DEFAULT: '#122628',
          secondary: '#445B5E',
          muted: '#667D80',
        },
        muted: {
          DEFAULT: '#EDF3F4',
          foreground: '#5B7275',
        },
        accent: {
          DEFAULT: '#E6F3F5',
          foreground: '#0B3F2B',
        },
        destructive: {
          DEFAULT: '#DC3545',
          foreground: '#FFFFFF',
        },
        card: {
          DEFAULT: '#FFFFFF',
          foreground: '#122628',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        lg: '0.75rem',
        md: '0.5rem',
        sm: '0.375rem',
      },
      boxShadow: {
        card: '0 1px 2px rgba(18, 38, 40, 0.04), 0 1px 3px rgba(18, 38, 40, 0.06)',
        elevated: '0 4px 16px rgba(18, 38, 40, 0.08), 0 1px 3px rgba(18, 38, 40, 0.05)',
        popover: '0 10px 30px rgba(18, 38, 40, 0.13)',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.2s ease-out',
      },
    },
  },
  plugins: [],
};
