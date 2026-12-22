import { useState } from 'react';
import { Heart } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle = 'ذكرى',
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#1B1720] via-[#131017] to-[#0B0A0C] text-[#A89FA9] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Heart className="w-6 h-6 text-[#D9777F]/60 mb-2" strokeWidth={1.5} />
        <span className="font-editorial text-lg text-[#F4EFEA]/80">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
