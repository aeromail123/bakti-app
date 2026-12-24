/** Design system BAKTI-QU. Ubah warna/ukuran di sini, bukan di masing-masing layar. */
export const colors = {
  logo: '#045D26',
  primary: '#087A43',
  primaryDark: '#075B36',
  primaryPressed: '#05472A',
  secondary: '#91BD42', // hanya hiasan & indikator: kontrasnya terlalu rendah untuk teks
  lime: '#B8D943', // hanya hiasan
  greenLight: '#EAF5E9',
  background: '#FAF9E9',
  cream: '#FFFDF5',
  white: '#FFFFFF',
  gold: '#F5B52E',
  goldLight: '#FEF4DC',
  goldText: '#7A5200',
  text: '#18382C',
  textSecondary: '#5D6B63', // sedikit lebih gelap dari #68766E agar nyaman dibaca di atas cream
  border: '#E4E8E1',
  inputBorder: '#8A978F', // kontras >= 3:1 supaya batas kolom terlihat
  error: '#B3261E',
  errorBg: '#FDECEA',
  overlay: 'rgba(24, 56, 44, 0.45)',
} as const;

/** Poppins untuk judul dan tombol, Inter untuk isi dan form. */
export const fonts = {
  heading: 'Poppins_600SemiBold',
  headingBold: 'Poppins_700Bold',
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
} as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { input: 16, button: 16, card: 20, panel: 28, pill: 999 } as const;
export const shadows = {
  card: '0 2px 12px rgba(7, 91, 54, 0.07)',
  raised: '0 8px 30px rgba(7, 91, 54, 0.12)',
} as const;

/** Batas lebar layar (px). */
export const breakpoints = { tablet: 768, desktop: 1024 } as const;
export const contentWidth = { form: 480, reading: 720, page: 1040 } as const;
