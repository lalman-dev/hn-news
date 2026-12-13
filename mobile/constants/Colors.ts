import type { ColorSchemeName } from 'react-native';

export const lightPalette = {
  ink: '#17251f',
  ink2: '#3d5047',
  muted: '#718077',
  faint: '#a9b5aa',
  paper: '#f3f5ef',
  surface: '#fbfcf8',
  surfaceRaised: '#e9eee5',
  rule: '#dce4d9',
  signal: '#b8e85a',
  signalDim: '#8fbf36',
  signalTint: 'rgba(184,232,90,0.18)',
  blue: '#547a70',
  danger: '#9b5148',
};

export const darkPalette = {
  ink: '#edf3e9',
  ink2: '#c3d0c4',
  muted: '#8b9c8e',
  faint: '#526458',
  paper: '#101a16',
  surface: '#17231d',
  surfaceRaised: '#202f27',
  rule: '#2b3c32',
  signal: '#c5f36b',
  signalDim: '#a4d34e',
  signalTint: 'rgba(197,243,107,0.10)',
  blue: '#9ab9a9',
  danger: '#e09a8f',
};

export type AppPalette = typeof lightPalette;
export const getPalette = (scheme: ColorSchemeName): AppPalette =>
  scheme === 'dark' ? darkPalette : lightPalette;

export default {
  light: {
    text: lightPalette.ink,
    background: lightPalette.paper,
    tint: lightPalette.signal,
    tabIconDefault: lightPalette.faint,
    tabIconSelected: lightPalette.ink,
  },
  dark: {
    text: darkPalette.ink,
    background: darkPalette.paper,
    tint: darkPalette.signal,
    tabIconDefault: darkPalette.muted,
    tabIconSelected: darkPalette.signal,
  },
};
