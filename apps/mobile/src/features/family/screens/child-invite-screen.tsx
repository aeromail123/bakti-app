import { useLocalSearchParams } from 'expo-router';

import { StateView } from '@/components/ui/state-view';

import { FamilyPage } from '../family-page';
import { InviteForm } from '../invite-form';

export function ChildInviteScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <FamilyPage title="Akun Anak" back={`/family/child/${id}`} width="form" parentOnly>
      {(family) => {
        const child = family.children.find((item) => item.id === id);
        if (!child || child.user_id || child.age_group !== 'teen') return <StateView icon="search" title="Undangan tidak tersedia" message="Akun sendiri hanya untuk usia 13 sampai 17 tahun." />;
        return (
          <InviteForm
            childId={id}
            heading={`Akun untuk ${child.name}`}
            explanation="Setelah punya akun, jurnal dan catatan pribadinya hanya bisa ia buka sendiri. Kamu melihat ringkasan jumlah kegiatan bila ia membagikannya."
            consentText={`Sebagai orang tua atau wali yang sah, saya menyetujui ${child.name} memiliki akun dan data kegiatannya diproses sesuai Kebijakan Privasi. Saya bisa mencabutnya kapan saja.`}
            nextStep={`Minta ${child.name} membuka halaman Daftar, memilih "Daftar dengan kode orang tua", lalu memasukkan kode ini.`}
          />
        );
      }}
    </FamilyPage>
  );
}
