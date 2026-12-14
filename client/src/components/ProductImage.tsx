import { useState, type ImgHTMLAttributes } from 'react';
import imageManifest from '../data/responsive-images.json';

export const PRODUCT_PLACEHOLDER = '/images/products/_placeholder.webp';

/** Keep the same square geometry when the source or its fallback loads. */
export default function ProductImage({
  src,
  alt,
  loading = 'lazy',
  sizes = '(max-width: 600px) calc(100vw - 40px), (max-width: 1000px) 45vw, 380px',
  fetchPriority,
  ...props
}: Omit<ImgHTMLAttributes<HTMLImageElement>, 'width' | 'height' | 'onError'>) {
  const [failedSource, setFailedSource] = useState<string>();
  const failed = failedSource === src;
  const variants = (imageManifest as Record<string, {src: string; width: number}[]>)[src || ''];
  return (
    <img
      {...props}
      {...(fetchPriority ? { fetchpriority: fetchPriority } : {})}
      src={failed ? PRODUCT_PLACEHOLDER : src}
      srcSet={!failed && variants ? variants.map(v => `${v.src} ${v.width}w`).join(', ') : undefined}
      sizes={sizes}
      alt={alt}
      width={1200}
      height={1200}
      loading={loading}
      decoding="async"
      onError={() => {
        // A failed placeholder must not cause an endless load/error loop.
        if (!failed && src !== PRODUCT_PLACEHOLDER) setFailedSource(src);
      }}
    />
  );
}

export function TemporaryImageBadge({ lowRes }: { lowRes?: boolean }) {
  return import.meta.env.DEV && lowRes ? (
    <span className="temporary-image-badge">Temporary image</span>
  ) : null;
}
