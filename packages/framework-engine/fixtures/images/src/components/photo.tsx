'use client';

import photo from '../photo.png?img';

export function Photo() {
  return <img {...photo} alt="from the client" sizes="50vw" />;
}
