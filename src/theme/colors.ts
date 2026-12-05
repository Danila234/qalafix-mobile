export const lightColors = {
  primary: '#1565C0',
  secondary: '#F57C00',
  success: '#2E7D32',
  warning: '#F9A825',
  error: '#C62828',
  background: '#F5F5F5',
  white: '#FFFFFF',
  textDark: '#212121',
  textGray: '#757575',
  textLight: '#BDBDBD',
  border: '#E0E0E0',
  onPrimary: '#FFFFFF',
};

export type ThemeColors = typeof lightColors;

export const darkColors: ThemeColors = {
  primary: '#64A5F5',
  secondary: '#FF9800',
  success: '#66BB6A',
  warning: '#FBC02D',
  error: '#EF5350',
  background: '#121212',
  white: '#202020',
  textDark: '#F5F5F5',
  textGray: '#A0A0A0',
  textLight: '#808080',
  border: '#353535',
  onPrimary: '#121212',
};

export const colors = lightColors;