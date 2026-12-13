import React from 'react';

interface LogoMarkProps {
  className?: string;
}

export const LogoMark: React.FC<LogoMarkProps> = ({ className = 'h-9 w-9' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect width="64" height="64" rx="18" fill="#D63378" />
    <path
      d="M32 49C30.4 49 17 40.2 17 28.5C17 22.3 21.8 17.5 27.6 17.5C30.3 17.5 32 19 32 21C32 19 33.7 17.5 36.4 17.5C42.2 17.5 47 22.3 47 28.5C47 40.2 33.6 49 32 49Z"
      fill="#FFFFFF"
      fillOpacity="0.96"
    />
    <circle cx="32" cy="30" r="4.5" fill="#D63378" />
  </svg>
);

