import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AsyncView } from '@/components/ui/async-view';
import { Card } from '@/components/ui/card';
import { IconBadge } from '@/components/ui/icon-badge';
import { ListRow } from '@/components/ui/list-row';
import { Screen } from '@/components/ui/screen';
import { StateView } from '@/components/ui/state-view';
import { Tag } from '@/components/ui/tag';
import { Text } from '@/components/ui/text';
import { spacing } from '@/constants/theme';
import { formatDateLong, todayIso } from '@/lib/date';
import { useAsync } from '@/lib/use-async';

import { fetchNotifications, markSeen, notificationIcon } from '../notification-service';

// Tanda "Baru" tetap terlihat pada kunjungan ini, lalu dianggap terbaca.
async function openNotifications() {
  const result = await fetchNotifications();
  if (result.unread) await markSeen();
  return result.items;
}

export function NotificationsScreen() {
  const router = useRouter();
  const state = useAsync(openNotifications);
  return (
    <Screen title="Notifikasi" back="/dashboard" width="reading">
      <Card>
        <AsyncView state={state}>
          {(items) =>
            items.length ? (
              items.map((item) => {
                const link = item.link;
                const description = [item.body, formatDateLong(todayIso(new Date(item.created_at)))].filter(Boolean).join(' · ');
                if (link) {
                  return (
                    <ListRow
                      key={item.id}
                      link
                      icon={notificationIcon(item.kind)}
                      title={item.title}
                      description={description}
                      trailing={item.unread ? <Tag>Baru</Tag> : undefined}
                      onPress={() => router.navigate(link as '/dashboard')}
                    />
                  );
                }
                return (
                  <View key={item.id} style={styles.row}>
                    <IconBadge name={notificationIcon(item.kind)} />
                    <View style={styles.text}>
                      <Text variant="label">{item.title}</Text>
                      <Text variant="helper">{description}</Text>
                    </View>
                    {item.unread && <Tag>Baru</Tag>}
                  </View>
                );
              })
            ) : (
              <StateView icon="bell" title="Belum ada notifikasi" message="Kabar dari keluarga, badge, dan materi baru muncul di sini." />
            )
          }
        </AsyncView>
      </Card>
      <Card>
        <ListRow link icon="sliders" title="Atur notifikasi" onPress={() => router.navigate('/profile/notifications')} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 64, padding: spacing.sm },
  text: { flex: 1, minWidth: 0 },
});
