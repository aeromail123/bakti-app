import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AsyncView } from '@/components/ui/async-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ChipTabs } from '@/components/ui/chip-tabs';
import { ConfirmButton } from '@/components/ui/confirm-button';
import { Notice } from '@/components/ui/notice';
import { StateView } from '@/components/ui/state-view';
import { Text } from '@/components/ui/text';
import { TextArea } from '@/components/ui/text-area';
import { spacing } from '@/constants/theme';
import { useAccount } from '@/features/account/hooks/use-account';
import { useForm } from '@/features/auth/hooks/use-form';
import { formatDateLong, todayIso } from '@/lib/date';
import { useAsync } from '@/lib/use-async';
import type { Appreciation, Family } from '@/types/database';

import { FamilyPage } from '../family-page';
import { deleteAppreciation, fetchAppreciations, memberName, sendAppreciation } from '../family-service';

const SUGGESTIONS = ['Terima kasih sudah membantu hari ini.', 'Aku senang kita bisa ngobrol tadi.', 'Aku melihat usahamu, dan aku menghargainya.'];

export function AppreciationScreen() {
  return (
    <FamilyPage title="Apresiasi" subtitle="Untuk menyampaikan hal baik. Hanya terlihat oleh pengirim dan penerima.">
      {(family) => <Appreciations family={family} />}
    </FamilyPage>
  );
}

function Appreciations({ family }: { family: Family }) {
  const { userId } = useAccount();
  const state = useAsync(fetchAppreciations);
  const [sent, setSent] = useState(0);
  const people = [
    ...family.parents.filter((parent) => parent.user_id !== userId).map((parent) => ({ value: `user:${parent.user_id}`, label: parent.name })),
    ...family.children.filter((child) => child.id !== family.my_child_id).map((child) => ({ value: `child:${child.id}`, label: child.name })),
  ];
  const recipient = (item: Appreciation) =>
    item.to_child ? (family.children.find((child) => child.id === item.to_child)?.name ?? 'Mantan anggota') : memberName(family, item.to_user);

  return (
    <>
      {people.length ? (
        <>
          {sent > 0 && <Notice tone="success">Apresiasi terkirim.</Notice>}
          <SendForm
            key={sent}
            familyId={family.id}
            people={people}
            onSent={async () => {
              await state.reload();
              setSent(sent + 1);
            }}
          />
        </>
      ) : (
        <Card>
          <StateView icon="users" title="Belum ada penerima" message="Tambahkan anak atau undang orang tua kedua lebih dulu." />
        </Card>
      )}
      <AsyncView state={state}>
        {(items) =>
          items.length ? (
            items.map((item) => (
              <Card key={item.id} style={styles.card}>
                <Text variant="helper">
                  {memberName(family, item.from_user)} untuk {recipient(item)} · {formatDateLong(todayIso(new Date(item.created_at)))}
                </Text>
                <Text>{item.message}</Text>
                {(item.from_user === userId || item.to_user === userId || (item.to_child !== null && item.to_child === family.my_child_id)) && (
                  <ConfirmButton
                    danger
                    title="Hapus"
                    question="Hapus apresiasi ini?"
                    message="Pesan akan hilang untuk pengirim dan penerima."
                    confirmLabel="Ya, hapus"
                    onConfirm={async () => {
                      const result = await deleteAppreciation(item.id);
                      if (!result) await state.reload();
                      return result;
                    }}
                  />
                )}
              </Card>
            ))
          ) : (
            <Card>
              <StateView icon="heart" title="Belum ada apresiasi" message="Ucapan sederhana bisa sangat berarti." />
            </Card>
          )
        }
      </AsyncView>
    </>
  );
}

type SendProps = { familyId: string; people: { value: string; label: string }[]; onSent: () => Promise<void> };

function SendForm({ familyId, people, onSent }: SendProps) {
  const { values, errors, failure, submitting, set, handleSubmit } = useForm(
    { to: people[0]?.value ?? '', message: '' },
    ({ message }) => (message.trim().length < 3 ? { message: 'Tulis pesanmu lebih dulu.' } : {}),
    async ({ to, message }) => {
      const [kind, id = ''] = to.split(':');
      const result = await sendAppreciation(familyId, { user: kind === 'user' ? id : null, child: kind === 'child' ? id : null }, message.trim());
      if (!result) await onSent();
      return result;
    },
  );
  return (
    <Card style={styles.card}>
      {failure && <Notice tone="error">{failure.message}</Notice>}
      <Text variant="label">Untuk</Text>
      <ChipTabs label="Penerima" options={people} value={values.to} onChange={(to) => set('to', to)} />
      <TextArea
        label="Pesan"
        value={values.message}
        onChangeText={(text) => set('message', text)}
        error={errors.message}
        hint="Hindari membandingkan atau menyindir."
        maxLength={300}
        rows={2}
      />
      <View style={styles.suggestions}>
        {SUGGESTIONS.map((text) => (
          <Pressable key={text} role="button" aria-label={`Pakai: ${text}`} onPress={() => set('message', text)}>
            <Text variant="helper" style={styles.suggestion}>
              {text}
            </Text>
          </Pressable>
        ))}
      </View>
      <Button title="Kirim" loading={submitting} onPress={handleSubmit} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md, padding: spacing.xl },
  suggestions: { gap: spacing.xs },
  suggestion: { paddingVertical: spacing.sm, textDecorationLine: 'underline' },
});
