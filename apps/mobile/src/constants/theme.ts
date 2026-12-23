/** Design system BAKTI. Ubah warna/ukuran di sini, bukan di masing-masing layar. */
export const colors = {
  primary: '#087A43',
  primaryDark: '#075B36',
  greenLight: '#EAF5E9',
  waveLight: '#A9D07A',
  waveDark: '#479461',
  cream: '#FFFDF5',
  gold: '#F5B52E',
  text: '#18382C',
  textSecondary: '#5D6B63', // sedikit lebih gelap dari #68766E agar nyaman dibaca di atas cream
  border: '#E4E8E1',
  inputBorder: '#8A978F', // kontras >= 3:1 supaya batas kolom terlihat
  white: '#FFFFFF',
  error: '#B3261E',
  errorBg: '#FDECEA',
} as const;

export const fonts = {
  regular: 'Figtree_400Regular',
  medium: 'Figtree_500Medium',
  semibold: 'Figtree_600SemiBold',
  bold: 'Figtree_700Bold',
} as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { input: 16, button: 28, card: 32 } as const;

/** Batas lebar layar (px). */
export const breakpoints = { tablet: 768, desktop: 1024 } as const;
