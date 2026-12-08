import React, { useId } from 'react';

interface BrandLogoProps {
  size?: number;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 36, className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const gradId = `english-bd-grad-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#0EA5E9" />
        </linearGradient>
      </defs>

      <rect x="2" y="2" width="44" height="44" rx="13" fill={`url(#${gradId})`} />

      {/* Speech Bubble + Open Book Emblem */}
      <path
        d="M12.5 16.5C12.5 14.57 14.07 13 16 13H29.5C31.43 13 33 14.57 33 16.5V26.5C33 28.43 31.43 30 29.5 30H20.8L14.5 35.2V30H16C14.07 30 12.5 28.43 12.5 26.5V16.5Z"
        fill="#FFFFFF"
      />
      {/* Crisp letter E strokes */}
      <path
        d="M18 18.2H26.5M18 21.8H24.2M18 25.4H26.5"
        stroke="#2563EB"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Sound pulse bars */}
      <rect x="35.5" y="19" width="2.6" height="6" rx="1.3" fill="#BAE6FD" />
      <rect x="35.5" y="27" width="2.6" height="9" rx="1.3" fill="#E0F2FE" />
    </svg>
  );
};
