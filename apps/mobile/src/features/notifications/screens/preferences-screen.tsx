import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { AsyncView } from '@/components/ui/async-view';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Notice } from '@/components/ui/notice';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { spacing } from '@/constants/theme';
import { useAccount } from '@/features/account/hooks/use-account';
import type { Failure } from '@/lib/db';
import { useAsync } from '@/lib/use-async';
import type { NotificationPreferences } from '@/types/database';

import { fetchPreferences, NOTIFICATION_KINDS, savePreferences } from '../notification-service';

export function NotificationPreferencesScreen() {
  const state = useAsync(fetchPreferences);
  return (
    <Screen title="Atur Notifikasi" subtitle="Notifikasi tampil di dalam aplikasi." back="/profile" width="form">
      <AsyncView state={state}>{(preferences) => <PreferenceForm initial={preferences} />}</AsyncView>
    </Screen>
  );
}

function PreferenceForm({ initial }: { initial: NotificationPreferences }) {
  const { userId } = useAccount();
  const [values, setValues] = useState(initial);
  const [failure, setFailure] = useState<Failure | null>(null);
  const change = async (next: NotificationPreferences) => {
    const before = values;
    setValues(next);
    const result = await savePreferences(userId, next);
    setFailure(result);
    if (result) setValues(before);
  };
  return (
    <Card style={styles.card}>
      <Text variant="subheading">Beri tahu aku tentang</Text>
      {failure && <Notice tone="error">{failure.message}</Notice>}
      {NOTIFICATION_KINDS.map(({ value, label }) => (
        <Checkbox key={value} label={label} checked={values[value]} onChange={(checked) => void change({ ...values, [value]: checked })}>
          {label}
        </Checkbox>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({ card: { gap: spacing.md, padding: spacing.xl } });
