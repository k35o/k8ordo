import type { ReactNode } from 'react';

import { Hydrated } from '../components/hydrated';

import '../components/frame.css';

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Hydrated />
        <main>{children}</main>
      </body>
    </html>
  );
}
