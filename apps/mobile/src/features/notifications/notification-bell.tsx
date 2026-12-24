import Feather from '@expo/vector-icons/Feather';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/text';
import { colors } from '@/constants/theme';
import { useAsync } from '@/lib/use-async';

import { fetchNotifications } from './notification-service';

/** Pintasan notifikasi di Beranda. Bila gagal dimuat, lonceng tetap bisa ditekan. */
export function NotificationBell() {
  const router = useRouter();
  const unread = useAsync(fetchNotifications).data?.unread ?? 0;
  return (
    <Pressable role="link" aria-label={unread ? `Notifikasi, ${unread} belum dibaca` : 'Notifikasi'} onPress={() => router.navigate('/notifications')} style={styles.bell}>
      <Feather name="bell" size={22} color={colors.white} />
      {unread > 0 && (
        <View style={styles.badge}>
          <Text variant="caption" style={styles.count}>
            {unread > 9 ? '9+' : unread}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bell: { position: 'absolute', zIndex: 1, top: 12, right: 12, width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 24, backgroundColor: colors.primaryDark },
  badge: { position: 'absolute', top: 4, right: 2, minWidth: 20, height: 20, paddingHorizontal: 4, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.goldLight },
  count: { lineHeight: 16, color: colors.goldText },
});
