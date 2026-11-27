import React, { useState } from 'react';

interface BrandBadgeProps {
  size?: 'sm' | 'md' | 'lg';
}

export const BrandBadge: React.FC<BrandBadgeProps> = ({ size = 'md' }) => {
  if (size === 'sm') {
    return (
      <span className="inline-flex items-center justify-center rounded-md bg-[#EA580C] px-3 py-1 shadow-xs">
        <span className="jalal-wordmark-outlined text-xl leading-none tracking-normal">
          جلال اوغلو
        </span>
      </span>
    );
  }

  if (size === 'lg') {
    return (
      <div className="inline-flex flex-col items-center">
        <div className="h-2.5 w-36 packaging-stripes opacity-90 mb-1.5" aria-hidden="true" />
        <div className="rounded-xl bg-[#EA580C] px-6 py-2.5 shadow-sm">
          <span className="jalal-wordmark-outlined-lg text-4xl sm:text-5xl leading-none">
            جلال اوغلو
          </span>
        </div>
      </div>
    );
  }

  return (
    <span className="inline-flex items-center justify-center rounded-lg bg-[#EA580C] px-4 py-1.5 shadow-xs">
      <span className="jalal-wordmark-outlined text-2xl leading-none">
        جلال اوغلو
      </span>
    </span>
  );
};

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  contain?: boolean;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  contain = false,
}) => {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-slate-100 text-slate-500 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="rounded-lg bg-[#EA580C] px-3 py-1 mb-2">
          <span className="jalal-wordmark-outlined text-lg leading-none">جلال اوغلو</span>
        </div>
        <span className="text-xs font-medium text-slate-600">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`${contain ? 'object-contain p-3 bg-white' : 'object-cover'} ${className}`}
    />
  );
};
