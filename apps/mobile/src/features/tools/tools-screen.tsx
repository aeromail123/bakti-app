import { useRouter } from 'expo-router';

import { Card } from '@/components/ui/card';
import { ListRow } from '@/components/ui/list-row';
import { Screen } from '@/components/ui/screen';
import { Tile, TileGrid } from '@/components/ui/tile';
import { locationStore } from '@/features/location/location-store';
import { NextPrayerCard } from '@/features/prayer/next-prayer-card';

export function ToolsScreen() {
  const router = useRouter();
  const { value: location } = locationStore.use();
  return (
    <Screen title="Tools Ibadah" subtitle="Pendamping ibadahmu sehari-hari.">
      <NextPrayerCard />
      <TileGrid>
        <Tile href="/tools/doa" icon="book-open" title="Doa & Dzikir" description="Lengkap dengan rujukan" />
        <Tile href="/tools/prayer" icon="clock" title="Waktu Shalat" description="Jadwal dan hitung mundur" />
        <Tile href="/tools/qibla" icon="compass" title="Arah Kiblat" description="Kompas dan peta" />
        <Tile href="/tools/tasbih" icon="plus-circle" title="Tasbih Digital" description="Hitung dzikirmu" />
        <Tile href="/tools/hijri" icon="calendar" title="Kalender Hijriah" description="Tanggal dan hari besar" />
      </TileGrid>
      <Card>
        <ListRow
          link
          icon="map-pin"
          title="Lokasi"
          description={location ? `${location.name}. Hanya disimpan di perangkat ini.` : 'Belum diatur'}
          onPress={() => router.navigate('/tools/location')}
        />
      </Card>
    </Screen>
  );
}
