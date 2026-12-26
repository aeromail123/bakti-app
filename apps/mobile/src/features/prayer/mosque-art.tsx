import Svg, { Path, Rect } from 'react-native-svg';

import { colors } from '@/constants/theme';

/** Siluet masjid sederhana sebagai hiasan kartu. */
export function MosqueArt({ width = 120 }: { width?: number }) {
  return (
    <Svg width={width} height={width * 0.7} viewBox="0 0 120 84" aria-hidden>
      <Path d="M0 84 C24 60 46 66 62 72 C82 60 104 58 120 68 V84 Z" fill={colors.secondary} opacity={0.5} />
      <Path d="M26 34 L30 22 L34 34 Z M94 34 L98 22 L102 34 Z" fill={colors.primaryDark} />
      <Rect x={27} y={34} width={6} height={44} fill={colors.primary} />
      <Rect x={95} y={34} width={6} height={44} fill={colors.primary} />
      <Path d="M64 14 V22" stroke={colors.gold} strokeWidth={2} />
      <Path d="M42 48 C42 34 58 32 64 21 C70 32 86 34 86 48 Z" fill={colors.gold} />
      <Rect x={40} y={48} width={48} height={30} fill={colors.primary} />
      <Path d="M58 78 V64 C58 58 64 56 64 54 C64 56 70 58 70 64 V78 Z" fill={colors.goldLight} />
    </Svg>
  );
}
