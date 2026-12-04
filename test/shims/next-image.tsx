// Test ortamı için next/image karşılığı (Next'in ürettiği <img> yapısına benzer)
import type { CSSProperties, ImgHTMLAttributes } from 'react';
type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> & { src: string; fill?: boolean; priority?: boolean; sizes?: string };
export default function Image({ src, alt, fill, priority, width, height, style, ...rest }: Props) {
  const s: CSSProperties = fill ? { position: 'absolute', height: '100%', width: '100%', inset: 0, color: 'transparent', ...style } : { color: 'transparent', ...style };
  return <img src={src} alt={alt} width={fill ? undefined : width} height={fill ? undefined : height} loading={priority ? undefined : 'lazy'} decoding="async" style={s} {...rest} />;
}
