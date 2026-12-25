export function Logo({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="2.5"
        y="9"
        width="59"
        height="46"
        rx="9"
        fill="#12151b"
        stroke="#323948"
        strokeWidth="2.5"
      />
      <rect x="9" y="15.5" width="46" height="33" rx="3.5" fill="#eceae1" />
      <rect x="13" y="19.5" width="38" height="3.5" rx="0.75" fill="#141513" />
      <rect x="13" y="27" width="23" height="5" rx="0.75" fill="#141513" />
      <rect
        x="38.5"
        y="27"
        width="12.5"
        height="5"
        rx="0.75"
        stroke="#141513"
        strokeWidth="1.5"
      />
      <rect x="13" y="36" width="34" height="5" rx="0.75" fill="#141513" />
      <rect x="13" y="44" width="38" height="1.5" fill="#141513" opacity="0.35" />
      <circle cx="53.5" cy="14.5" r="3" fill="#34d399" />
    </svg>
  );
}
