export function BrandMark({
  dark = false,
  compact = false,
}: {
  dark?: boolean;
  compact?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="28"
          height="28"
          rx="8"
          fill={dark ? '#6D28D9' : '#1E1B4B'}
        />
        <path
          d="M14 6.5L19.5 14L14 21.5L8.5 14L14 6.5Z"
          stroke="#C4B5FD"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <circle cx="14" cy="14" r="2.25" fill="#FFFFFF" />
      </svg>
      {!compact && (
        <span
          className={`font-display font-bold tracking-tight text-lg ${
            dark ? 'text-white' : 'text-slate-900'
          }`}
        >
          CareerOS AI
        </span>
      )}
    </span>
  );
}
