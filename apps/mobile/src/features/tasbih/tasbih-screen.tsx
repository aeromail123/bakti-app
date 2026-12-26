import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, useWindowDimensions, Vibration, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { ChipTabs } from '@/components/ui/chip-tabs';
import { ConfirmDialog } from '@/components/ui/dialog';
import { ListRow } from '@/components/ui/list-row';
import { Notice } from '@/components/ui/notice';
import { Screen } from '@/components/ui/screen';
import { LoadingView } from '@/components/ui/state-view';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { colors, fonts, spacing } from '@/constants/theme';
import { useAccount } from '@/features/account/hooks/use-account';
import { todayIso } from '@/lib/date';
import type { Failure } from '@/lib/db';
import { useBreakpoint } from '@/lib/use-breakpoint';

import { saveSession } from './tasbih-service';
import { MAX_COUNT, newSessionId, PHRASES, startProgress, tasbihStore, TARGETS, type TasbihProgress } from './tasbih-store';

/** iPhone tidak menyediakan getaran singkat untuk web, dan getaran bawaannya terlalu panjang untuk tiap hitungan. */
const canVibrate = Platform.OS === 'android' || (Platform.OS === 'web' && typeof navigator !== 'undefined' && 'vibrate' in navigator);

export function TasbihScreen() {
  const { userId } = useAccount();
  const { ready, value } = tasbihStore.use();
  return (
    <Screen title="Tasbih Digital" back="/tools">
      {/* Hitungan milik akun lain di perangkat yang sama tidak ditampilkan. */}
      {ready ? <Counter progress={value?.userId === userId ? value : startProgress(userId)} /> : <LoadingView label="Memuat" />}
    </Screen>
  );
}

function Counter({ progress }: { progress: TasbihProgress }) {
  const router = useRouter();
  const wide = useBreakpoint() === 'desktop';
  const [custom, setCustom] = useState(!PHRASES.some((phrase) => phrase === progress.dhikr));
  const [resetting, setResetting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState<Failure | null>(null);
  const [finished, setFinished] = useState<Pick<TasbihProgress, 'dhikr' | 'count' | 'target'> | null>(null);

  const { dhikr, target, count, vibrate } = progress;
  const update = (changes: Partial<TasbihProgress>) => tasbihStore.set({ ...progress, ...changes });
  const nameError = dhikr.trim().length < 2 ? 'Tulis nama bacaan, minimal 2 huruf' : undefined;

  const add = () => {
    if (count >= MAX_COUNT) return;
    setFinished(null);
    update({ count: count + 1 });
    if (canVibrate && vibrate) Vibration.vibrate(count + 1 === target ? 200 : 20);
  };
  const restart = () => update({ count: 0, sessionId: newSessionId() });
  const finish = async () => {
    setSaving(true);
    const result = await saveSession({ id: progress.sessionId, dhikr: dhikr.trim(), count, target, performed_on: todayIso() });
    setSaving(false);
    setFailure(result);
    if (result) return;
    setFinished({ dhikr, count, target });
    restart();
  };

  const counter = (
    <View style={[styles.counter, wide && styles.half]}>
      <CounterButton count={count} target={target} label={dhikr} onPress={add} />
      <Text variant="helper" style={styles.center}>
        {target !== null && count >= target ? 'Targetmu sudah tercapai. Boleh dilanjutkan.' : 'Tekan lingkaran untuk menghitung'}
      </Text>
      {failure && <Notice tone="error">{`${failure.message} Hitunganmu masih tersimpan di perangkat ini.`}</Notice>}
      {finished && (
        <Notice tone="success">
          {`Tersimpan: ${finished.dhikr} ${finished.count} kali${finished.target ? ` dari target ${finished.target}` : ''}.`}
        </Notice>
      )}
      <View style={styles.actions}>
        <View style={styles.action}>
          <Button title="Ulang" variant="secondary" disabled={count === 0 || saving} onPress={() => setResetting(true)} />
        </View>
        <View style={styles.action}>
          <Button title="Selesai" disabled={count === 0 || Boolean(nameError)} loading={saving} onPress={() => void finish()} />
        </View>
      </View>
    </View>
  );

  const options = (
    <View style={[styles.options, wide && styles.half]}>
      <Card style={styles.card}>
        <Text variant="subheading">Bacaan</Text>
        {count > 0 ? (
          <Text variant="helper">{dhikr}. Selesaikan atau ulang hitungan ini untuk mengganti bacaan.</Text>
        ) : (
          <>
            <ChipTabs
              label="Pilihan bacaan"
              options={[...PHRASES.map((phrase) => ({ value: phrase as string, label: phrase as string })), { value: '', label: 'Tulis sendiri' }]}
              value={custom ? '' : dhikr}
              onChange={(value) => {
                setCustom(value === '');
                update({ dhikr: value });
              }}
            />
            {custom && (
              <TextField label="Nama bacaan" icon="edit-2" value={dhikr} maxLength={60} error={nameError} onChangeText={(text) => update({ dhikr: text })} />
            )}
          </>
        )}
        <Text variant="subheading">Target</Text>
        <ChipTabs
          label="Target hitungan"
          options={TARGETS.map((value) => ({ value: String(value), label: value === null ? 'Tanpa target' : String(value) }))}
          value={String(target)}
          onChange={(value) => update({ target: value === 'null' ? null : Number(value) })}
        />
        {canVibrate && (
          <Checkbox label="Getar setiap hitungan" checked={vibrate} onChange={(checked) => update({ vibrate: checked })}>
            Getar setiap hitungan
          </Checkbox>
        )}
      </Card>
      <Card>
        <ListRow link icon="clock" title="Riwayat" description="Hanya kamu yang bisa melihatnya" onPress={() => router.navigate('/tools/tasbih/history')} />
      </Card>
    </View>
  );

  return (
    <View style={wide ? styles.columns : styles.stack}>
      {counter}
      {options}
      <ConfirmDialog
        visible={resetting}
        title="Ulang dari nol?"
        message={`Hitungan ${count} tidak akan disimpan.`}
        confirmLabel="Ya, ulang"
        onConfirm={() => {
          restart();
          setResetting(false);
        }}
        onCancel={() => setResetting(false)}
      />
    </View>
  );
}

const STROKE = 14;

/** Seluruh lingkaran adalah tombol, agar mudah ditekan dengan ibu jari. */
function CounterButton({ count, target, label, onPress }: { count: number; target: number | null; label: string; onPress: () => void }) {
  const { width, height } = useWindowDimensions();
  const size = Math.min(280, width - 80, Math.max(200, height * 0.42));
  const r = (size - STROKE) / 2;
  const length = 2 * Math.PI * r;
  const circle = { cx: size / 2, cy: size / 2, r, strokeWidth: STROKE };
  const share = target ? Math.min(1, count / target) : 0;
  return (
    <Pressable
      role="button"
      aria-label={`Tambah hitungan ${label}. Sekarang ${count}`}
      onPress={onPress}
      style={({ pressed }) => [styles.button, { width: size, height: size, borderRadius: size / 2 }, pressed && styles.pressed]}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle {...circle} fill="none" stroke={colors.greenLight} />
        {share > 0 && (
          <Circle
            {...circle}
            fill="none"
            stroke={colors.primary}
            strokeLinecap="round"
            strokeDasharray={`${length * share} ${length}`}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        )}
      </Svg>
      <Text style={styles.count}>{count}</Text>
      <Text variant="label" style={styles.of}>
        {target ? `dari ${target}` : 'tanpa target'}
      </Text>
      <Text numberOfLines={2} style={styles.phrase}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.xl },
  columns: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.xl },
  counter: { gap: spacing.lg, alignItems: 'center' },
  options: { gap: spacing.lg },
  half: { flex: 1, minWidth: 0 },
  card: { gap: spacing.md },
  center: { textAlign: 'center' },
  actions: { flexDirection: 'row', gap: spacing.md, width: '100%', maxWidth: 400 },
  action: { flex: 1 },
  button: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.xxl, backgroundColor: colors.white, userSelect: 'none', touchAction: 'manipulation' } as object,
  pressed: { backgroundColor: colors.greenLight },
  count: { fontFamily: fonts.headingBold, fontSize: 64, lineHeight: 76, color: colors.primaryDark, fontVariant: ['tabular-nums'] },
  of: { color: colors.textSecondary },
  phrase: { marginTop: spacing.sm, fontFamily: fonts.heading, fontSize: 18, lineHeight: 24, textAlign: 'center', color: colors.text },
});
