'use client';

import React, { useState } from 'react';
import Image, { type StaticImageData } from 'next/image';

interface SmartImageProps {
  src: string | StaticImageData;
  fallbackSrc?: StaticImageData;
  alt: string;
  fill?: boolean;
  priority?: boolean;
  sizes?: string;
  className?: string;
}

export default function SmartImage({
  src,
  fallbackSrc,
  alt,
  fill = true,
  priority = false,
  sizes,
  className,
}: SmartImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const currentKey = typeof src === 'string' ? src : src.src;
  const resolvedSrc = failedSrc === currentKey && fallbackSrc ? fallbackSrc : src;

  return (
    <Image
      src={resolvedSrc}
      alt={alt}
      fill={fill}
      priority={priority}
      sizes={sizes}
      className={className}
      referrerPolicy="no-referrer"
      onError={() => {
        if (typeof src === 'string' && fallbackSrc) {
          setFailedSrc(src);
        }
      }}
    />
  );
}
