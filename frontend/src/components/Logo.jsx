export function DevRankLogo({ size = 32, showText = true }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="DevRank logo"
      >
        <defs>
          <linearGradient id="drGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop stopColor="#3B82F6" />
            <stop offset="1" stopColor="#9333EA" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="10" fill="url(#drGrad)" />
        <path
          d="M14 14L8.5 20L14 26"
          stroke="white"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M26 14L31.5 20L26 26"
          stroke="white"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M17 24L20 14L23 24"
          stroke="#E0E7FF"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {showText && (
        <span className="font-extrabold text-lg tracking-tight text-slate-900 dark:text-white">
          Dev<span className="bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">Rank</span>
        </span>
      )}
    </div>
  );
}
