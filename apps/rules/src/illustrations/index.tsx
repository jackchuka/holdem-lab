import type { IllustrationId } from '../content/types';

export function Illustration({ id }: { id: IllustrationId }) {
  return <div className="illustration" role="img" aria-label={id} />;
}
