import type { ReactNode } from 'react';
import Nav from './Nav';

export default function DocPage({ children }: { children: ReactNode }) {
  return (
    <div className="pg">
      <Nav solid />
      <div className="doc">{children}</div>
    </div>
  );
}
