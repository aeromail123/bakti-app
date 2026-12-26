import { useRouter } from 'expo-router';

import { Card } from '@/components/ui/card';
import { ListRow } from '@/components/ui/list-row';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { Tile, TileGrid } from '@/components/ui/tile';

/** Pintu masuk semua fitur pengembangan diri. */
export function GrowthScreen() {
  const router = useRouter();
  return (
    <Screen title="Pengembangan Diri" subtitle="Tumbuh pelan-pelan, dengan caramu sendiri.">
      <TileGrid>
        <Tile href="/activities" icon="check-square" title="Kebiasaan" description="Jaga langkah kecilmu" />
        <Tile href="/growth/planner" icon="sun" title="Planner harian" description="Rencana di sela shalat" />
        <Tile href="/activities/missions" icon="flag" title="Misi kebaikan" description="Harian dan mingguan" />
        <Tile href="/growth/kindness" icon="gift" title="Journey of Kindness" description="Kebaikan selangkah demi selangkah" />
        <Tile href="/activities/journal" icon="edit-3" title="Jurnal" description="Refleksi dan syukur" />
        <Tile href="/growth/goals" icon="target" title="Target pribadi" description="Kamu yang menentukan" />
        <Tile href="/growth/achievements" icon="award" title="Pencapaian" description="Pohon pertumbuhanmu" />
        <Tile href="/growth/statistics" icon="activity" title="Statistik" description="Hanya untukmu" />
      </TileGrid>
      <Text variant="subheading">Melihat perjalananmu</Text>
      <Card>
        <ListRow link icon="map" title="Perjalanan diri" description="Momen yang ingin kamu ingat" onPress={() => router.navigate('/growth/journey')} />
        <ListRow
          link
          icon="calendar"
          title="Evaluasi pekan ini"
          description="Tinjau perjalananmu selama sepekan"
          onPress={() => router.navigate('/activities/journal/write?kind=weekly')}
        />
        <ListRow
          link
          icon="bar-chart-2"
          title="Evaluasi bulan ini"
          description="Lihat perubahan dan rencanakan bulan depan"
          onPress={() => router.navigate('/activities/journal/write?kind=monthly')}
        />
      </Card>
    </Screen>
  );
}
