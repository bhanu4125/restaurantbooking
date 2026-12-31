import { useState } from 'react';
import { FALLBACK_IMAGE_URI } from '../../data/media.js';
import { cn } from '../../utils/cn.js';

/**
 * Editorial image wrapper that keeps a warm cream placeholder behind
 * progressive network loads and falls back gracefully to AMBRA's SVG crest
 * if the remote asset fails to load.
 */
export default function EditorialImage({
  src,
  alt,
  fallbackSrc = FALLBACK_IMAGE_URI,
  className,
  onError,
  ...props
}) {
  const [failed, setFailed] = useState(false);

  const resolvedSrc = !src || failed ? fallbackSrc : src;

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      onError={(event) => {
        if (!failed) setFailed(true);
        onError?.(event);
      }}
      className={cn('bg-cream-deep', className)}
      {...props}
    />
  );
}
