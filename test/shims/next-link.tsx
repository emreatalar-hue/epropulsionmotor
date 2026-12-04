// Test ortamı için next/link karşılığı
import type { AnchorHTMLAttributes, ReactNode } from 'react';
type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; prefetch?: boolean; children?: ReactNode };
export default function Link({ href, prefetch: _p, children, ...rest }: Props) {
  return <a href={href} {...rest}>{children}</a>;
}
