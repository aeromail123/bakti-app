import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet } from 'react-native';

import { AsyncView } from '@/components/ui/async-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ChipTabs } from '@/components/ui/chip-tabs';
import { ListRow } from '@/components/ui/list-row';
import { Screen } from '@/components/ui/screen';
import { StateView } from '@/components/ui/state-view';
import { spacing } from '@/constants/theme';
import { useAccount } from '@/features/account/hooks/use-account';
import { contentIcon } from '@/features/learning/learning-service';
import { formatDateLong } from '@/lib/date';
import { useAsync } from '@/lib/use-async';
import type { ContentStatus } from '@/types/database';

import { fetchByStatus, STATUSES } from '../admin-service';

const PAGE_SIZE = 20;

export function AdminScreen() {
  const router = useRouter();
  const { permissions } = useAccount().summary;
  const [status, setStatus] = useState<ContentStatus>(permissions.includes('content.review') ? 'pending_review' : 'draft');
  return (
    <Screen title="Panel Pengelola" subtitle="Setiap materi harus disetujui peninjau sebelum terbit." back="/profile">
      {['activities.manage', 'notifications.send', 'settings.manage', 'roles.manage'].some((permission) => permissions.includes(permission)) && (
        <Card>
          {permissions.includes('activities.manage') && (
            <>
              <ListRow link icon="flag" title="Misi dan tantangan" onPress={() => router.navigate('/admin/missions')} />
              <ListRow link icon="award" title="Badge dan level" onPress={() => router.navigate('/admin/badges')} />
            </>
          )}
          {permissions.includes('notifications.send') && (
            <ListRow link icon="bell" title="Pengumuman" onPress={() => router.navigate('/admin/announcements')} />
          )}
          {permissions.includes('settings.manage') && (
            <ListRow link icon="sliders" title="Pengaturan sistem" description="Fitur aplikasi dan daftar izin" onPress={() => router.navigate('/admin/settings')} />
          )}
          {permissions.includes('roles.manage') && (
            <ListRow link icon="users" title="Kelola role" description="Beri akses kepada editor dan peninjau" onPress={() => router.navigate('/admin/roles')} />
          )}
        </Card>
      )}
      {permissions.some((permission) => permission.startsWith('content.')) && (
        <Card>
          <ListRow link icon="book-open" title="Periksa doa dan dzikir" onPress={() => router.navigate('/admin/devotions')} />
          <ListRow link icon="map" title="Jalur belajar" onPress={() => router.navigate('/admin/path')} />
        </Card>
      )}
      <ChipTabs label="Status materi" options={STATUSES} value={status} onChange={setStatus} />
      {permissions.includes('content.write') && <Button title="Tulis materi baru" onPress={() => router.navigate('/admin/content/new')} />}
      <StatusList key={status} status={status} />
    </Screen>
  );
}

function StatusList({ status }: { status: ContentStatus }) {
  const router = useRouter();
  const [limit, setLimit] = useState(PAGE_SIZE);
  const state = useAsync(useCallback(() => fetchByStatus(status, limit), [status, limit]));
  return (
    <Card style={styles.list}>
      <AsyncView state={state}>
        {(items) => (
          <>
            {items.length === 0 && <StateView icon="inbox" title="Tidak ada materi" message="Belum ada materi dengan status ini." />}
            {items.map((item) => (
              <ListRow
                key={item.id}
                link
                icon={contentIcon(item.content_type)}
                title={item.title}
                description={`Versi ${item.version} · diperbarui ${formatDateLong(item.updated_at.slice(0, 10))}`}
                onPress={() => router.navigate(`/admin/content/${item.id}`)}
              />
            ))}
            {items.length === limit && <Button title="Muat lebih banyak" variant="secondary" onPress={() => setLimit(limit + PAGE_SIZE)} />}
          </>
        )}
      </AsyncView>
    </Card>
  );
}

const styles = StyleSheet.create({ list: { gap: spacing.xs } });
