import { useRouter } from 'expo-router';

import { ListRow } from '@/components/ui/list-row';

import { contentIcon, describe, type ContentCard } from './learning-service';

export function ContentList({ contents }: { contents: ContentCard[] }) {
  const router = useRouter();
  return contents.map((content) => (
    <ListRow
      key={content.id}
      link
      icon={contentIcon(content.content_type)}
      title={content.title}
      description={describe(content)}
      onPress={() => router.navigate(`/learn/${content.id}`)}
    />
  ));
}
