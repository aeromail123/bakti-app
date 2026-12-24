import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AsyncView } from '@/components/ui/async-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Screen } from '@/components/ui/screen';
import { StateView } from '@/components/ui/state-view';
import { Text } from '@/components/ui/text';
import { spacing } from '@/constants/theme';
import { formatDateLong, todayIso } from '@/lib/date';
import { useAsync } from '@/lib/use-async';

import { AUDIT_ACTIONS, AUDIT_PAGE_SIZE, fetchAudit } from '../admin-service';

const when = (value: string) => {
  const date = new Date(value);
  return `${formatDateLong(todayIso(date))} ${String(date.getHours()).padStart(2, '0')}.${String(date.getMinutes()).padStart(2, '0')}`;
};

export function AuditScreen() {
  // Tumpukan penanda halaman agar bisa mundur.
  const [cursors, setCursors] = useState<(number | null)[]>([null]);
  const before = cursors.at(-1) ?? null;
  const state = useAsync(useCallback(() => fetchAudit(before), [before]));
  return (
    <Screen title="Audit Log" subtitle="Catatan tindakan penting. Tidak bisa diubah dari aplikasi." width="reading">
      <AsyncView state={state}>
        {(entries) => {
          const last = entries.at(-1);
          return (
            <>
              <Card style={styles.card}>
                {entries.length === 0 && <StateView icon="list" title="Belum ada catatan" message="Tindakan penting akan tercatat di sini." />}
                {entries.map((entry) => (
                  <View key={entry.id}>
                    <Text variant="label">{AUDIT_ACTIONS[entry.action] ?? entry.action}</Text>
                    <Text variant="helper">
                      {entry.actor ?? 'Akun terhapus atau sistem'} · {when(entry.created_at)}
                    </Text>
                    <Text variant="caption">
                      {entry.entity} {entry.entity_id.slice(0, 8)}
                      {Object.entries(entry.details)
                        .map(([key, value]) => ` · ${key}: ${String(value)}`)
                        .join('')}
                    </Text>
                  </View>
                ))}
              </Card>
              {cursors.length > 1 && <Button title="Lebih baru" variant="secondary" onPress={() => setCursors(cursors.slice(0, -1))} />}
              {entries.length === AUDIT_PAGE_SIZE && last && <Button title="Lebih lama" variant="secondary" onPress={() => setCursors([...cursors, last.id])} />}
            </>
          );
        }}
      </AsyncView>
    </Screen>
  );
}

const styles = StyleSheet.create({ card: { gap: spacing.lg, padding: spacing.xl } });
