import React, { useState } from 'react';

interface MonogramLogoProps {
  variant?: 'navy' | 'light';
  size?: 'sm' | 'md' | 'lg';
}

const BRAND_LOGO_PATH = '/assets/aistudio/logo-horizontal-light_75d329ec.png';

export const MonogramLogo: React.FC<MonogramLogoProps> = ({
  variant = 'navy',
  size = 'md',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const dimensions =
    size === 'sm' ? 'w-10 h-10' : size === 'lg' ? 'w-14 h-14' : 'w-12 h-12';

  const outerStroke = variant === 'navy' ? '#0B192C' : '#E2E8F0';
  const innerFill = variant === 'navy' ? '#0B192C' : '#FFFFFF';
  const accentStroke = variant === 'navy' ? '#64748B' : '#94A3B8';

  if (!imgFailed) {
    return (
      <span
        className={`${dimensions} shrink-0 inline-flex items-center justify-center rounded-md bg-white overflow-hidden p-0.5 ${
          variant === 'light'
            ? 'border border-[#1E3A5F]'
            : 'border border-[#E2E6EC]'
        }`}
      >
        <img
          src={BRAND_LOGO_PATH}
          alt="EA Hukuk & Danışmanlık Logosu"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-contain"
        />
      </span>
    );
  }

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${dimensions} shrink-0`}
      aria-label="EA Monogram Logo"
      role="img"
    >
      {/* Architectural double-frame seal */}
      <rect
        x="3"
        y="3"
        width="58"
        height="58"
        rx="2"
        stroke={outerStroke}
        strokeWidth="2"
      />
      <rect
        x="7.5"
        y="7.5"
        width="49"
        height="49"
        rx="1"
        stroke={accentStroke}
        strokeWidth="0.9"
        strokeOpacity="0.55"
      />
      {/* Interlocking geometric E and A monogram */}
      <path
        d="M17 20H30.5M17 20V44M17 32H28M17 44H30.5"
        stroke={innerFill}
        strokeWidth="2.6"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <line
        x1="33.5"
        y1="17"
        x2="33.5"
        y2="47"
        stroke={accentStroke}
        strokeWidth="1"
        strokeOpacity="0.65"
      />
      <path
        d="M36.5 44L43 20L49.5 44M38.7 36.5H47.3"
        stroke={innerFill}
        strokeWidth="2.6"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  );
};
