// Theme.ts - Global theme configuration

export const Theme = {
  colors: {
    primary: '#34D399', // Green
    primaryLight: '#A7F3D0',
    primaryDark: '#059669',
    secondary: '#8B5CF6', // Purple
    secondaryLight: '#C4B5FD',
    secondaryDark: '#6D28D9',
    accent: '#F97316', // Orange
    accentLight: '#FDBA74',
    accentDark: '#C2410C',
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    gray: {
      100: '#F3F4F6',
      200: '#E5E7EB',
      300: '#D1D5DB',
      400: '#9CA3AF',
      500: '#6B7280',
      600: '#4B5563',
      700: '#374151',
      800: '#1F2937',
      900: '#111827',
    },
    black: '#000000',
    white: '#FFFFFF',
    background: '#F9FAFB',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  borderRadius: {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    full: 9999,
  },
  fonts: {
    heading: {
      fontFamily: 'Poppins-Bold',
      lineHeight: 1.2,
    },
    subheading: {
      fontFamily: 'Poppins-SemiBold',
      lineHeight: 1.3,
    },
    body: {
      fontFamily: 'Inter-Regular',
      lineHeight: 1.5,
    },
    button: {
      fontFamily: 'Inter-SemiBold',
      lineHeight: 1.25,
    },
  },
  fontSizes: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    xxxl: 32,
  },
  shadows: {
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.18,
      shadowRadius: 1,
      elevation: 1,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.23,
      shadowRadius: 2.62,
      elevation: 4,
    },
    lg: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 4.65,
      elevation: 8,
    },
  },
};