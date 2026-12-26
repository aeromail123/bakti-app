import { StyleSheet, View } from 'react-native';

import { AsyncView } from '@/components/ui/async-view';
import { Card } from '@/components/ui/card';
import { ConfirmButton } from '@/components/ui/confirm-button';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { spacing } from '@/constants/theme';
import { useAsync } from '@/lib/use-async';

import { HijriSettings } from '../hijri-settings';
import { fetchFeatures, fetchRolePermissions, ROLES, setFeature } from '../admin-service';

const FEATURE_NAMES: Record<string, string> = { teen_accounts: 'Akun remaja' };

export function SettingsScreen() {
  const features = useAsync(fetchFeatures);
  const roles = useAsync(fetchRolePermissions);
  return (
    <Screen title="Pengaturan Sistem" back="/admin" width="reading">
      <AsyncView state={features}>
        {(items) =>
          items.map(({ key, description, enabled }) => (
            <Card key={key} style={styles.card}>
              <Text variant="subheading">{FEATURE_NAMES[key] ?? key}</Text>
              <Text>{description}</Text>
              <Text variant="label">Status: {enabled ? 'menyala' : 'mati'}</Text>
              <ConfirmButton
                title={enabled ? 'Matikan' : 'Nyalakan'}
                question={enabled ? 'Matikan fitur ini?' : 'Nyalakan fitur ini?'}
                message={enabled ? 'Undangan baru tidak bisa dibuat. Akun yang sudah ada tetap berjalan.' : `${description} Pastikan syaratnya sudah terpenuhi.`}
                confirmLabel={enabled ? 'Ya, matikan' : 'Ya, nyalakan'}
                onConfirm={async () => {
                  const result = await setFeature(key, !enabled);
                  if (!result) await features.reload();
                  return result;
                }}
              />
            </Card>
          ))
        }
      </AsyncView>
      <HijriSettings />
      <Card style={styles.card}>
        <Text variant="subheading">Izin setiap role</Text>
        <Text variant="helper">Hanya bisa diubah lewat migration agar setiap perubahan ditinjau dan terlacak.</Text>
        <AsyncView state={roles}>
          {(permissions) =>
            ROLES.map(({ key, name }) => (
              <View key={key}>
                <Text variant="label">{name}</Text>
                <Text variant="helper">{permissions[key]?.join(', ') ?? 'Tidak ada izin'}</Text>
              </View>
            ))
          }
        </AsyncView>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({ card: { gap: spacing.md, padding: spacing.xl } });
