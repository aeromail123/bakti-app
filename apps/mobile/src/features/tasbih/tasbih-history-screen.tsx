import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AsyncView } from '@/components/ui/async-view';
import { Card } from '@/components/ui/card';
import { ConfirmButton } from '@/components/ui/confirm-button';
import { Screen } from '@/components/ui/screen';
import { StateView } from '@/components/ui/state-view';
import { Text } from '@/components/ui/text';
import { colors, fonts, spacing } from '@/constants/theme';
import { useAccount } from '@/features/account/hooks/use-account';
import { formatDateLong, todayIso } from '@/lib/date';
import { useAsync } from '@/lib/use-async';
import type { TasbihSession } from '@/types/database';

import { deleteAllSessions, fetchSessions } from './tasbih-service';

function byDate(sessions: TasbihSession[]) {
  const days = new Map<string, TasbihSession[]>();
  for (const session of sessions) days.set(session.performed_on, [...(days.get(session.performed_on) ?? []), session]);
  return [...days];
}

export function TasbihHistoryScreen() {
  const router = useRouter();
  const { userId } = useAccount();
  const state = useAsync(fetchSessions);
  const today = todayIso();

  return (
    <Screen title="Riwayat Tasbih" subtitle="Catatan untuk dirimu sendiri. Tidak dibandingkan dengan siapa pun." back="/tools/tasbih" width="reading">
      <AsyncView state={state}>
        {(sessions) =>
          sessions.length === 0 ? (
            <Card>
              <StateView
                icon="clock"
                title="Belum ada riwayat"
                message="Tekan Selesai setelah berdzikir untuk menyimpannya di sini."
                action={{ label: 'Mulai berdzikir', onPress: () => router.navigate('/tools/tasbih') }}
              />
            </Card>
          ) : (
            <>
              {byDate(sessions).map(([date, items]) => (
                <Card key={date} style={styles.day}>
                  <Text variant="subheading">{date === today ? 'Hari ini' : formatDateLong(date)}</Text>
                  {items.map((session) => (
                    <View key={session.id} style={styles.row}>
                      <Text style={styles.name}>{session.dhikr}</Text>
                      <Text style={styles.count}>
                        {session.count}
                        {session.target ? ` / ${session.target}` : ''}
                      </Text>
                    </View>
                  ))}
                </Card>
              ))}
              {sessions.length === 100 && <Text variant="helper">Menampilkan 100 catatan terakhir.</Text>}
              <ConfirmButton
                title="Hapus semua riwayat"
                question="Hapus semua riwayat?"
                message="Seluruh catatan tasbihmu dihapus dan tidak bisa dikembalikan."
                confirmLabel="Ya, hapus"
                danger
                onConfirm={async () => {
                  const failure = await deleteAllSessions(userId);
                  if (!failure) await state.reload();
                  return failure;
                }}
              />
            </>
          )
        }
      </AsyncView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  day: { gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 44, borderTopWidth: 1, borderColor: colors.border },
  name: { flex: 1, minWidth: 0 },
  count: { fontFamily: fonts.semibold, color: colors.primaryDark, fontVariant: ['tabular-nums'] },
});
