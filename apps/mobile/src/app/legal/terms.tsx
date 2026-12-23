import { TERMS } from '@/features/legal/documents';
import { LegalScreen } from '@/features/legal/legal-screen';

export default function Page() {
  return <LegalScreen document={TERMS} />;
}
