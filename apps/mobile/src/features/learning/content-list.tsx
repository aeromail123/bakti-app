import { useRouter } from 'expo-router';

import { ListRow } from '@/components/ui/list-row';

import { contentIcon, describe, type ContentCard } from './learning-service';

type Props = { contents: ContentCard[]; path?: '/learn' | '/learn/quiz' };

export function ContentList({ contents, path = '/learn' }: Props) {
  const router = useRouter();
  return contents.map((content) => (
    <ListRow
      key={content.id}
      link
      icon={contentIcon(content.content_type)}
      title={content.title}
      description={describe(content)}
      onPress={() => router.navigate(`${path}/${content.id}`)}
    />
  ));
}
