const ICONS = {
  sun: (
    <>
      <circle cx="50" cy="50" r="16" />
      <path d="M50 14v10M50 76v10M14 50h10M76 50h10M24.5 24.5l7 7M68.5 68.5l7 7M24.5 75.5l7-7M68.5 31.5l7-7" />
    </>
  ),
  "partly-cloudy": (
    <>
      <circle cx="38" cy="35" r="12" />
      <path d="M38 15v6M38 49v6M18 35h6M52 35h6M24 21l4 4M48 45l4 4" />
      <path d="M34 67c-8 0-14-5-14-12 0-7 6-13 14-13 2 0 4 0 6 1 2-6 8-10 15-10 9 0 17 7 17 16v1c5 1 8 5 8 10 0 6-5 11-12 11H34Z" />
    </>
  ),
  cloud: <path d="M29 69c-9 0-16-6-16-14 0-8 7-14 16-14 2 0 4 0 6 1 2-8 10-13 19-13 11 0 20 8 20 19v1c6 1 11 6 11 12 0 7-6 13-14 13H29Z" />,
  mist: (
    <>
      <path d="M22 38h56" />
      <path d="M16 50h48" />
      <path d="M28 62h50" />
    </>
  ),
  drizzle: (
    <>
      <path d="M29 52c-9 0-16-6-16-14 0-8 7-14 16-14 2 0 4 0 6 1 2-8 10-13 19-13 11 0 20 8 20 19v1c6 1 11 6 11 12 0 7-6 13-14 13H29Z" />
      <path d="M34 66l-4 10M50 66l-4 10M66 66l-4 10" />
    </>
  ),
  rain: (
    <>
      <path d="M29 52c-9 0-16-6-16-14 0-8 7-14 16-14 2 0 4 0 6 1 2-8 10-13 19-13 11 0 20 8 20 19v1c6 1 11 6 11 12 0 7-6 13-14 13H29Z" />
      <path d="M32 67l-5 14M48 67l-5 14M64 67l-5 14" />
    </>
  ),
  snow: (
    <>
      <path d="M29 49c-9 0-16-6-16-14 0-8 7-14 16-14 2 0 4 0 6 1 2-8 10-13 19-13 11 0 20 8 20 19v1c6 1 11 6 11 12 0 7-6 13-14 13H29Z" />
      <path d="M34 70h0M50 70h0M66 70h0" />
      <path d="M34 65v10M29 70h10M31 67l6 6M37 67l-6 6" />
      <path d="M50 65v10M45 70h10M47 67l6 6M53 67l-6 6" />
      <path d="M66 65v10M61 70h10M63 67l6 6M69 67l-6 6" />
    </>
  ),
  thunder: (
    <>
      <path d="M29 49c-9 0-16-6-16-14 0-8 7-14 16-14 2 0 4 0 6 1 2-8 10-13 19-13 11 0 20 8 20 19v1c6 1 11 6 11 12 0 7-6 13-14 13H29Z" />
      <path d="M51 53 40 72h10l-5 15 17-23H52l7-11Z" />
    </>
  ),
  unknown: (
    <>
      <circle cx="50" cy="50" r="28" />
      <path d="M43 40a8 8 0 1 1 11 8c-4 2-5 4-5 8" />
      <circle cx="50" cy="68" r="2" />
    </>
  )
};

export default function WeatherIcon({ type, className = "" }) {
  const icon = ICONS[type] ?? ICONS.unknown;
  return (
    <svg
      className={className}
      viewBox="0 0 100 100"
      role="img"
      aria-label="weather icon"
      fill="none"
      stroke="currentColor"
      strokeWidth="5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {icon}
    </svg>
  );
}
