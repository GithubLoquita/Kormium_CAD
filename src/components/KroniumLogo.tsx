import React, { useState } from 'react';

const CLOUDINARY_LOGO_URL =
  import.meta.env.VITE_CLOUDINARY_LOGO_URL ||
  'https://res.cloudinary.com/doq1ara3j/image/upload/v1798059765/file_0000000059a092118fdaaa7683e4c52d_bu3jgt.png';

interface KroniumLogoProps {
  size?: number;
  showWordmark?: boolean;
  className?: string;
}

/**
 * Official KRONIUM CAD geometric orange K monogram logo.
 * Loads from VITE_CLOUDINARY_LOGO_URL and preserves aspect ratio.
 * Falls back gracefully to an inline geometric orange K SVG if the CDN fails.
 */
export const KroniumLogo: React.FC<KroniumLogoProps> = ({
  size = 28,
  showWordmark = true,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <span className={`inline-flex shrink-0 items-center gap-2.5 select-none ${className}`}>
      {!imgFailed ? (
        <img
          src={CLOUDINARY_LOGO_URL}
          alt="KRONIUM CAD"
          width={size}
          height={size}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          style={{ width: size, height: size }}
          className="shrink-0 object-contain"
        />
      ) : (
        <svg
          width={size}
          height={size}
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          className="shrink-0"
        >
          <path d="M5 4H11.5V28H5V4Z" fill="#FF6A00" />
          <path d="M13 15.8L23.5 4H28L17.4 16L28 28H23.2L13 15.8Z" fill="#FF8C24" />
          <path d="M11.5 13L15.8 16L11.5 19V13Z" fill="#FF6A00" />
        </svg>
      )}
      {showWordmark && (
        <span className="font-display text-[15px] font-bold tracking-[0.06em] whitespace-nowrap k-text">
          KRONIUM <span className="font-semibold text-[var(--k-primary)]">CAD</span>
        </span>
      )}
    </span>
  );
};
