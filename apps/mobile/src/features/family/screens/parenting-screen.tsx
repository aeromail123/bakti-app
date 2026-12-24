import { ContentBrowser } from '@/features/learning/screens/learn-screen';

import { FamilyPage } from '../family-page';

export function ParentingScreen() {
  return (
    <FamilyPage title="Ruang Parenting" subtitle="Materi untuk orang tua, ditinjau sebelum terbit." parentOnly>
      {() => <ContentBrowser collection="parenting" />}
    </FamilyPage>
  );
}
