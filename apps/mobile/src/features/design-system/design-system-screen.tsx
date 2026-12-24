import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Logo } from '@/components/brand/logo';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { ChipTabs } from '@/components/ui/chip-tabs';
import { ConfirmDialog } from '@/components/ui/dialog';
import { Notice } from '@/components/ui/notice';
import { ProgressBar, ProgressRing } from '@/components/ui/progress';
import { Screen } from '@/components/ui/screen';
import { StateView } from '@/components/ui/state-view';
import { Tag } from '@/components/ui/tag';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { colors, radius, spacing } from '@/constants/theme';

const PALETTE = ['primaryDark', 'primary', 'secondary', 'lime', 'greenLight', 'gold', 'background', 'cream', 'text', 'error'] as const;
const TABS = [
  { value: 'daily', label: 'Harian' },
  { value: 'weekly', label: 'Mingguan' },
  { value: 'monthly', label: 'Bulanan' },
] as const;

/** Etalase komponen untuk ditinjau bersama. Tidak tersedia di production. */
export function DesignSystemScreen() {
  const [tab, setTab] = useState<(typeof TABS)[number]['value']>('daily');
  const [checked, setChecked] = useState(true);
  const [text, setText] = useState('');
  const [open, setOpen] = useState(false);

  return (
    <Screen title="Design System" subtitle="Contoh komponen untuk ditinjau. Semua angka di halaman ini hanya contoh." back="/" width="reading">
      <Card style={styles.card}>
        <Text variant="subheading">Logo</Text>
        <View style={styles.row}>
          <Logo size={72} />
          <Logo size={40} direction="horizontal" />
          <View style={styles.dark}>
            <Logo size={40} direction="horizontal" color={colors.white} />
          </View>
        </View>
      </Card>
      <Card style={styles.card}>
        <Text variant="subheading">Warna</Text>
        <View style={styles.row}>
          {PALETTE.map((name) => (
            <View key={name} style={styles.swatch}>
              <View style={[styles.color, { backgroundColor: colors[name] }]} />
              <Text variant="caption">{name}</Text>
              <Text variant="caption">{colors[name]}</Text>
            </View>
          ))}
        </View>
      </Card>
      <Card style={styles.card}>
        <Text variant="subheading">Tipografi</Text>
        <Text variant="title">Judul halaman, Poppins Bold</Text>
        <Text variant="subheading">Subjudul, Poppins SemiBold</Text>
        <Text>Isi teks memakai Inter agar nyaman dibaca pada layar kecil.</Text>
        <Text variant="label">Label form</Text>
        <Text variant="helper">Teks bantuan</Text>
        <Text variant="caption">Keterangan kecil</Text>
      </Card>
      <Card style={styles.card}>
        <Text variant="subheading">Tombol</Text>
        <Button title="Utama" arrow onPress={() => setOpen(true)} />
        <Button title="Sekunder" variant="secondary" onPress={() => setOpen(true)} />
        <Button title="Berisiko" variant="danger" onPress={() => setOpen(true)} />
        <Button title="Memuat" loading onPress={() => {}} />
        <Button title="Nonaktif" disabled onPress={() => {}} />
      </Card>
      <Card style={styles.card}>
        <Text variant="subheading">Form</Text>
        <TextField label="Kolom biasa" icon="user" value={text} onChangeText={setText} hint="Teks bantuan saat kolom aktif." />
        <TextField label="Kolom dengan kesalahan" icon="mail" value="nama@" error="Format email belum benar." />
        <TextField label="Password" icon="lock" password value={text} onChangeText={setText} />
        <Checkbox label="Contoh pilihan" checked={checked} onChange={setChecked}>
          Contoh pilihan
        </Checkbox>
        <Notice tone="success">Contoh pesan berhasil.</Notice>
        <Notice tone="error">Contoh pesan gagal.</Notice>
      </Card>
      <Card style={styles.card}>
        <Text variant="subheading">Tab, progres, dan status</Text>
        <ChipTabs label="Rentang waktu" options={TABS} value={tab} onChange={setTab} />
        <ProgressBar value={3} max={5} label="Contoh progres" />
        <View style={styles.row}>
          <ProgressRing value={3} max={5} label="Contoh progres melingkar" />
          <ProgressRing value={0} max={5} label="Contoh progres kosong" />
          <Tag>Segera</Tag>
        </View>
      </Card>
      <Card>
        <StateView icon="inbox" title="Belum ada data" message="Contoh keadaan kosong yang memberi arahan langkah berikutnya." />
      </Card>
      <ConfirmDialog
        visible={open}
        title="Contoh dialog"
        message="Dialog dipakai sebelum tindakan penting."
        confirmLabel="Mengerti"
        onConfirm={() => setOpen(false)}
        onCancel={() => setOpen(false)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.lg },
  dark: { padding: spacing.lg, borderRadius: radius.input, backgroundColor: colors.primaryDark },
  swatch: { width: 88, gap: spacing.xs },
  color: { height: 48, borderRadius: radius.input, borderWidth: 1, borderColor: colors.border },
});
