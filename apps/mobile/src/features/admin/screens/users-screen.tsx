import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AsyncView } from '@/components/ui/async-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ChipTabs } from '@/components/ui/chip-tabs';
import { ConfirmButton } from '@/components/ui/confirm-button';
import { ListRow } from '@/components/ui/list-row';
import { Screen } from '@/components/ui/screen';
import { StateView } from '@/components/ui/state-view';
import { Tag } from '@/components/ui/tag';
import { Text } from '@/components/ui/text';
import { TextArea } from '@/components/ui/text-area';
import { TextField } from '@/components/ui/text-field';
import { spacing } from '@/constants/theme';
import { useAccount } from '@/features/account/hooks/use-account';
import { formatDateLong, todayIso } from '@/lib/date';
import { useAsync } from '@/lib/use-async';
import type { AdminUserDetail } from '@/types/database';

import { fetchUser, fetchUsers, ROLES, setSuspended, USER_PAGE_SIZE } from '../admin-service';

const FILTERS = [
  { value: 'all', label: 'Semua' },
  { value: 'adult', label: 'Dewasa' },
  { value: 'teen', label: 'Remaja' },
  { value: 'suspended', label: 'Ditangguhkan' },
] as const;
const AGE_LABELS = { teen: 'Remaja', adult: 'Dewasa' };
const ageLabel = (group: 'teen' | 'adult' | null) => (group ? AGE_LABELS[group] : 'Usia belum diisi');

export function UsersScreen() {
  const router = useRouter();
  const [text, setText] = useState('');
  const [query, setQuery] = useState<{ search: string; filter: (typeof FILTERS)[number]['value']; page: number }>({ search: '', filter: 'all', page: 0 });
  const state = useAsync(useCallback(() => fetchUsers(query.search, query.filter, query.page), [query]));
  const search = () => setQuery({ ...query, search: text.trim(), page: 0 });
  return (
    <Screen title="Pengguna" subtitle="Hanya data akun. Jurnal, keluarga, dan catatan pribadi tidak bisa dibuka." width="reading">
      <TextField label="Cari nama atau email" icon="search" value={text} onChangeText={setText} returnKeyType="search" onSubmitEditing={search} autoCapitalize="none" maxLength={100} />
      <Button title="Cari" variant="secondary" onPress={search} />
      <ChipTabs label="Saring pengguna" options={FILTERS} value={query.filter} onChange={(filter) => setQuery({ ...query, filter, page: 0 })} />
      <AsyncView state={state}>
        {({ total, items }) => (
          <>
            <Text variant="helper">{total} pengguna</Text>
            <Card>
              {items.length === 0 && <StateView icon="users" title="Tidak ada hasil" message="Coba kata kunci atau saringan lain." />}
              {items.map((user) => (
                <ListRow
                  key={user.id}
                  link
                  icon="user"
                  title={user.full_name}
                  description={`${user.email} · ${ageLabel(user.age_group)}`}
                  trailing={user.suspended ? <Tag>Ditangguhkan</Tag> : undefined}
                  onPress={() => router.navigate(`/admin/users/${user.id}`)}
                />
              ))}
            </Card>
            {query.page > 0 && <Button title="Halaman sebelumnya" variant="secondary" onPress={() => setQuery({ ...query, page: query.page - 1 })} />}
            {(query.page + 1) * USER_PAGE_SIZE < total && <Button title="Halaman berikutnya" variant="secondary" onPress={() => setQuery({ ...query, page: query.page + 1 })} />}
          </>
        )}
      </AsyncView>
    </Screen>
  );
}

export function UserScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const state = useAsync(useCallback(() => fetchUser(id), [id]));
  return (
    <Screen title="Detail Pengguna" back="/admin/users" width="form">
      <AsyncView state={state}>{(user) => <UserDetail user={user} reload={state.reload} />}</AsyncView>
    </Screen>
  );
}

function UserDetail({ user, reload }: { user: AdminUserDetail; reload: () => Promise<void> }) {
  const { userId, summary } = useAccount();
  const [reason, setReason] = useState('');
  const rows = [
    ['Email', user.email],
    ['Kelompok usia', ageLabel(user.age_group)],
    ['Bergabung', formatDateLong(todayIso(new Date(user.created_at)))],
    ['Role', user.roles.map((role) => ROLES.find(({ key }) => key === role)?.name ?? role).join(', ') || 'Pengguna'],
    ['Materi selesai (30 hari)', String(user.lessons)],
    ['Misi selesai (30 hari)', String(user.missions)],
  ];
  return (
    <>
      <Card style={styles.card}>
        <Text variant="title">{user.full_name}</Text>
        {user.suspended && <Tag>Ditangguhkan</Tag>}
        {rows.map(([label, value]) => (
          <View key={label}>
            <Text variant="helper">{label}</Text>
            <Text>{value}</Text>
          </View>
        ))}
      </Card>
      {summary.permissions.includes('users.manage') && user.id !== userId && (
        <Card style={styles.card}>
          <Text variant="subheading">{user.suspended ? 'Pulihkan akun' : 'Tangguhkan akun'}</Text>
          <Text>{user.suspended ? 'Pengguna bisa memakai aplikasi lagi.' : 'Pengguna tidak bisa memakai aplikasi, tetapi datanya tetap tersimpan.'}</Text>
          <TextArea label="Alasan" value={reason} onChangeText={setReason} maxLength={300} rows={2} hint="Tercatat di audit log." />
          <ConfirmButton
            danger={!user.suspended}
            title={user.suspended ? 'Pulihkan' : 'Tangguhkan'}
            question={user.suspended ? `Pulihkan akun ${user.full_name}?` : `Tangguhkan akun ${user.full_name}?`}
            message="Tindakan ini dan alasannya tercatat."
            confirmLabel={user.suspended ? 'Ya, pulihkan' : 'Ya, tangguhkan'}
            onConfirm={async () => {
              const result = await setSuspended(user.id, !user.suspended, reason);
              if (!result) {
                setReason('');
                await reload();
              }
              return result;
            }}
          />
        </Card>
      )}
    </>
  );
}

const styles = StyleSheet.create({ card: { gap: spacing.md, padding: spacing.xl } });
