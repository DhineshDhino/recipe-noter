import React, { useId } from 'react';

interface CulinaryLogoProps {
  className?: string;
  size?: number;
}

export default function CulinaryLogo({ className = '', size = 40 }: CulinaryLogoProps) {
  const rawId = useId();
  const gradId = `culinary-pot-bg-${rawId.replace(/:/g, '')}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 48 48"
      width={size}
      height={size}
      fill="none"
      data-testid="culinary-logo"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id={gradId} x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FF9138" />
          <stop offset="55%" stopColor="#FF6D00" />
          <stop offset="100%" stopColor="#DD5200" />
        </linearGradient>
      </defs>

      {/* Squircle Brand Tile */}
      <rect x="2" y="2" width="44" height="44" rx="12" fill={`url(#${gradId})`} />
      <rect
        x="2.75"
        y="2.75"
        width="42.5"
        height="42.5"
        rx="11.25"
        stroke="rgba(255, 255, 255, 0.24)"
        strokeWidth="1.5"
      />

      {/* Subtle Simmering Ember Base */}
      <ellipse cx="24" cy="39.5" rx="10" ry="2" fill="#FFF7EC" fillOpacity="0.28" />

      {/* Rising Aroma Steam Curls */}
      <path
        d="M17.5 16.5C16.3 14.5 18.7 13 17.5 11"
        stroke="#FFF8F0"
        strokeWidth="2"
        strokeLinecap="round"
        strokeOpacity="0.92"
      />
      <path
        d="M24 15.2C22.6 12.9 25.4 11 24 8.5"
        stroke="#FFF8F0"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M30.5 16.5C29.3 14.5 31.7 13 30.5 11"
        stroke="#FFF8F0"
        strokeWidth="2"
        strokeLinecap="round"
        strokeOpacity="0.92"
      />

      {/* Pot Lid & Knob */}
      <circle cx="24" cy="18" r="2.2" fill="#FFF8F0" />
      <path
        d="M12.5 22.8C14.2 19.3 18.6 17.8 24 17.8C29.4 17.8 33.8 19.3 35.5 22.8H12.5Z"
        fill="#FFF8F0"
      />
      <rect x="11" y="22.8" width="26" height="2" rx="1" fill="#FFD199" />

      {/* Side Kadai Handles */}
      <path
        d="M11 26.2H8.4C7.3 26.2 6.6 27 6.6 28C6.6 29 7.3 29.8 8.4 29.8H11"
        stroke="#FFF8F0"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M37 26.2H39.6C40.7 26.2 41.4 27 41.4 28C41.4 29 40.7 29.8 39.6 29.8H37"
        stroke="#FFF8F0"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Simmering Cooking Pot Body */}
      <path
        d="M11 25.5H37V29.3C37 34.4 31.8 37.8 24 37.8C16.2 37.8 11 34.4 11 29.3V25.5Z"
        fill="#FFF8F0"
      />
      <path
        d="M15.8 30.8C18.3 32.7 29.7 32.7 32.2 30.8"
        stroke="#FF6D00"
        strokeOpacity="0.45"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}
