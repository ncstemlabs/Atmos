import { useId } from 'react';

export function LogoMark({ size = 28, className }: { size?: number; className?: string }) {
  const rawId = useId();
  const id = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const bgId = `atmos-bg-${id}`;
  const orbId = `atmos-orb-${id}`;

  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={bgId} x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">
          <stop stopColor="#242844" />
          <stop offset="1" stopColor="#0b0b10" />
        </linearGradient>
        <linearGradient id={orbId} x1="6" y1="6" x2="26" y2="26" gradientUnits="userSpaceOnUse">
          <stop stopColor="#a7b8ff" />
          <stop offset="0.55" stopColor="#8e8cf0" />
          <stop offset="1" stopColor="#f0b27a" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="30" height="30" rx="9" fill={`url(#${bgId})`} />
      <circle cx="16" cy="16" r="11" fill={`url(#${orbId})`} opacity="0.16" />
      <path
        d="M6.6 18.3c2.8-5 5.9-7.5 9.4-7.5s6.6 2.5 9.4 7.5"
        stroke={`url(#${orbId})`}
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <path
        d="M10.2 23c1.9-2.9 3.8-4.3 5.8-4.3s3.9 1.4 5.8 4.3"
        stroke="#f5f5f7"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.9"
      />
      <circle cx="16" cy="11.1" r="2.4" fill={`url(#${orbId})`} />
    </svg>
  );
}
