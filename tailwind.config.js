/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx,html}"],
  theme: {
    extend: {
      colors: {
        // Paleta Premium TurnoPro - Nueva especificación
        primary: {
          50: '#E3F0FF',
          100: '#C7E1FF',
          200: '#89CAFF',
          300: '#4BB3FF',
          400: '#0D87E8',
          500: '#0476D9', // Azul Principal
          600: '#0361B8',
          700: '#034D97',
          800: '#023876',
          900: '#011E4D',
        },
        secondary: {
          50: '#E0EFFE',
          100: '#C1DFFE',
          200: '#7BAFFE',
          300: '#4A9EFE',
          400: '#328BD9', // Azul Secundario
          500: '#328BD9',
          600: '#2770B0',
          700: '#1C5587',
          800: '#143A5E',
          900: '#0C1F35',
        },
        accent: {
          light: '#22B7F2', // Azul Claro
          orange: '#F27405', // Naranja Energía
        },
        neutral: {
          50: '#F2F2F2', // Gris Claro - Backgrounds
          100: '#E5E7EB',
          200: '#D1D5DB',
          300: '#9CA3AF',
          500: '#6B7280', // Gris Oscuro - Secondary Text
          600: '#4B5563',
          700: '#374151',
          900: '#1A1A1A', // Negro - Primary Text
        },
        surface: {
          DEFAULT: '#FFFFFF', // Blanco
          light: '#F2F2F2', // Gris Claro
        },

        // Alias heredados, apuntando a la paleta premium actual.
        ivory: '#F2F2F2',
        shell: '#FFFFFF',
        rose: '#0476D9',
        clay: '#328BD9',
        sage: '#6B7280',
        ink: '#1A1A1A',
        muted: '#6B7280',
        line: '#F2F2F2',
      },
      fontFamily: {
        poppins: ['Poppins', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        inter: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        xs: ['12px', { lineHeight: '1.4' }],
        sm: ['14px', { lineHeight: '1.5' }],
        base: ['16px', { lineHeight: '1.5' }],
        lg: ['18px', { lineHeight: '1.4' }],
        xl: ['22px', { lineHeight: '1.3' }],
        '2xl': ['28px', { lineHeight: '1.3' }],
        '3xl': ['32px', { lineHeight: '1.2' }],
      },
      borderRadius: {
        xs: '8px',
        sm: '12px',
        base: '16px',
        lg: '20px',
        full: '9999px',
      },
      boxShadow: {
        xs: '0 2px 8px rgba(0, 0, 0, 0.08)',
        sm: '0 4px 12px rgba(4, 118, 217, 0.2)',
        md: '0 8px 16px rgba(0, 0, 0, 0.12)',
        lg: '0 8px 24px rgba(0, 0, 0, 0.15)',
        xl: '0 18px 50px rgba(4, 118, 217, 0.12)',
        // Glassmorphism
        glass: '0 8px 32px rgba(31, 38, 135, 0.37)',
      },
      animation: {
        fadeIn: 'fadeIn 200ms ease-in-out',
        slideUp: 'slideUp 250ms ease-out',
        scaleHover: 'scaleHover 200ms ease-out',
        shimmer: 'shimmer 1.5s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(16px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        scaleHover: {
          '0%': { transform: 'scale(1)' },
          '100%': { transform: 'scale(1.01)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-1000px 0' },
          '100%': { backgroundPosition: '1000px 0' },
        },
      },
      spacing: {
        xs: '8px',
        sm: '16px',
        md: '24px',
        lg: '32px',
        xl: '48px',
      },
      maxWidth: {
        md: '28rem',
        xl: '36rem',
      },
    },
  },
};
