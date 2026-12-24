import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { assetUrl, cn } from '../lib/utils';

interface ArtImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  eager?: boolean;
  sizes?: string;
}

/** Image with a graceful fallback if a file is ever missing. */
export function ArtImage({ src, alt, className, imgClassName, eager = false, sizes }: ArtImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn(
          'flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-primary via-wine-soft to-secondary text-gold',
          className
        )}
      >
        <Sparkles className="h-8 w-8 opacity-70" aria-hidden="true" />
        <span className="px-4 text-center font-display text-lg italic text-ivory/75">A lovely image belongs here</span>
      </div>
    );
  }

  return (
    <img
      src={assetUrl(src)}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      sizes={sizes}
      onError={() => setFailed(true)}
      className={cn('h-full w-full object-cover', className, imgClassName)}
      draggable={false}
    />
  );
}
