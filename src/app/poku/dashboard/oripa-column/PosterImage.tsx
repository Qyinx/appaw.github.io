'use client';

import { fitPosterImage, posterRatioClass } from './pool-eval';
import type { Pool } from './types';

export default function PosterImage({
  pool,
  alt,
  className,
}: {
  pool: Pool;
  alt: string;
  className?: string;
}) {
  const ratioCls = posterRatioClass(pool);
  return (
    <img
      className={`${ratioCls}${className ? ` ${className}` : ''}`}
      src={pool.customImg}
      alt={alt}
      onLoad={(e) => fitPosterImage(e.currentTarget)}
    />
  );
}