import type { SVGProps } from "react";

export type CuteDashboardIconName =
  | "items"
  | "notes"
  | "expenses"
  | "bills"
  | "running"
  | "workouts";

const iconConfig = {
  items: {
    bg: "#DDF1FB",
    border: "#9ED1EA",
    accent: "#3381B1",
    pin: "#54B4F0",
  },
  notes: {
    bg: "#FFF4C8",
    border: "#E9C969",
    accent: "#D9AD4A",
    pin: "#F3BC3C",
  },
  expenses: {
    bg: "#FFE0D0",
    border: "#F4AE89",
    accent: "#F18846",
    pin: "#F59C79",
  },
  bills: {
    bg: "#E7EEF4",
    border: "#B9C8D3",
    accent: "#374756",
    pin: "#5F7180",
  },
  running: {
    bg: "#DDF1FB",
    border: "#9ED1EA",
    accent: "#3381B1",
    pin: "#54B4F0",
  },
  workouts: {
    bg: "#FFF4C8",
    border: "#E9C969",
    accent: "#D9AD4A",
    pin: "#F3BC3C",
  },
} satisfies Record<
  CuteDashboardIconName,
  { bg: string; border: string; accent: string; pin: string }
>;

type CuteDashboardIconProps = SVGProps<SVGSVGElement> & {
  name: CuteDashboardIconName;
};

export function CuteDashboardIcon({
  name,
  className,
  ...props
}: CuteDashboardIconProps) {
  const tone = iconConfig[name];
  const gradientId = `cute-icon-${name}`;

  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      fill="none"
      role="img"
      aria-hidden="true"
      {...props}
    >
      <defs>
        <linearGradient id={gradientId} x1="14" x2="50" y1="10" y2="54">
          <stop stopColor="#FFFFFF" stopOpacity="0.78" />
          <stop offset="1" stopColor={tone.bg} />
        </linearGradient>
        <filter
          id={`${gradientId}-shadow`}
          x="0"
          y="0"
          width="64"
          height="64"
          colorInterpolationFilters="sRGB"
        >
          <feDropShadow
            dx="0"
            dy="5"
            stdDeviation="4"
            floodColor="#0C2C5B"
            floodOpacity="0.16"
          />
        </filter>
      </defs>

      <rect
        x="7"
        y="8"
        width="50"
        height="48"
        rx="15"
        fill={`url(#${gradientId})`}
        stroke={tone.border}
        strokeWidth="1.5"
        filter={`url(#${gradientId}-shadow)`}
      />
      <circle cx="47.5" cy="17.5" r="5.5" fill={tone.pin} />
      <circle cx="45.8" cy="15.9" r="1.7" fill="#FFFFFF" opacity="0.72" />

      {name === "notes" ? <NotesArtwork tone={tone} /> : null}
      {name === "items" ? <ItemsArtwork tone={tone} /> : null}
      {name === "expenses" ? <ExpensesArtwork tone={tone} /> : null}
      {name === "bills" ? <BillsArtwork tone={tone} /> : null}
      {name === "running" ? <RunningArtwork tone={tone} /> : null}
      {name === "workouts" ? <WorkoutsArtwork tone={tone} /> : null}
    </svg>
  );
}

function NotesArtwork({ tone }: { tone: (typeof iconConfig)["notes"] }) {
  const notes = [
    { x: 16, y: 20, fill: "#FFE58A", pin: "#F18846", rotate: -6 },
    { x: 31, y: 18, fill: "#BFE3F6", pin: "#3381B1", rotate: 5 },
    { x: 18, y: 35, fill: "#CDEDA7", pin: "#54B4F0", rotate: 4 },
    { x: 34, y: 35, fill: "#FFD0C0", pin: "#D9AD4A", rotate: -5 },
  ];

  return (
    <g>
      <rect
        x="14"
        y="18"
        width="36"
        height="30"
        rx="7"
        fill="#DFAE71"
        opacity="0.66"
      />
      <rect
        x="16"
        y="19"
        width="32"
        height="26"
        rx="5"
        fill="#F4D5A0"
        stroke="#D7A565"
        strokeWidth="1"
      />
      {notes.map((note) => (
        <g
          key={`${note.x}-${note.y}`}
          transform={`rotate(${note.rotate} ${note.x + 5} ${note.y + 5})`}
        >
          <rect
            x={note.x}
            y={note.y}
            width="10"
            height="10"
            rx="1.6"
            fill={note.fill}
            stroke="#F8F2DF"
            strokeWidth="0.6"
          />
          <circle cx={note.x + 5} cy={note.y - 0.2} r="1.8" fill={note.pin} />
        </g>
      ))}
      <path
        d="M23 47h19"
        stroke={tone.accent}
        strokeLinecap="round"
        strokeWidth="2.4"
        opacity="0.5"
      />
    </g>
  );
}

function ItemsArtwork({ tone }: { tone: (typeof iconConfig)["items"] }) {
  return (
    <g stroke={tone.accent} strokeLinecap="round" strokeLinejoin="round">
      <path
        d="M20 28.5 32 22l12 6.5-12 6.7-12-6.7Z"
        fill="#F5FBFE"
        strokeWidth="2.5"
      />
      <path d="M20 29v12.5L32 48l12-6.5V29" strokeWidth="2.5" />
      <path d="M32 35.2V48" strokeWidth="2.5" />
      <path d="M25.8 25.4 38 32" strokeWidth="1.8" opacity="0.55" />
    </g>
  );
}

function ExpensesArtwork({ tone }: { tone: (typeof iconConfig)["expenses"] }) {
  return (
    <g>
      <rect
        x="17"
        y="22"
        width="30"
        height="23"
        rx="6"
        fill="#FFF7EF"
        stroke={tone.accent}
        strokeWidth="2.4"
      />
      <path
        d="M18.5 28h27"
        stroke={tone.accent}
        strokeLinecap="round"
        strokeWidth="2.4"
      />
      <circle cx="39" cy="37" r="3.5" fill={tone.accent} opacity="0.78" />
      <path
        d="M25 36h7"
        stroke={tone.accent}
        strokeLinecap="round"
        strokeWidth="2.4"
        opacity="0.72"
      />
    </g>
  );
}

function BillsArtwork({ tone }: { tone: (typeof iconConfig)["bills"] }) {
  return (
    <g>
      <rect
        x="19"
        y="19"
        width="26"
        height="29"
        rx="5"
        fill="#F9FCFE"
        stroke={tone.accent}
        strokeWidth="2.4"
      />
      <path
        d="M24 28h16M24 35h16M24 42h9"
        stroke={tone.accent}
        strokeLinecap="round"
        strokeWidth="2.2"
        opacity="0.72"
      />
      <path
        d="M38 19v6h7"
        stroke={tone.accent}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2.2"
      />
    </g>
  );
}

function RunningArtwork({ tone }: { tone: (typeof iconConfig)["running"] }) {
  return (
    <g>
      <path
        d="M18 43c6-10 10-17 14-25 4 8 8 15 14 25"
        stroke={tone.accent}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="3.4"
      />
      <path
        d="M27 34h10M24 40h16"
        stroke="#FFFFFF"
        strokeLinecap="round"
        strokeWidth="2.2"
        opacity="0.85"
      />
      <circle cx="32" cy="20" r="3" fill={tone.accent} />
    </g>
  );
}

function WorkoutsArtwork({ tone }: { tone: (typeof iconConfig)["workouts"] }) {
  return (
    <g
      stroke={tone.accent}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="3"
    >
      <path d="M21 35h22" />
      <path d="M17 29v12M23 27v16M41 27v16M47 29v12" />
      <path d="M27 35h10" strokeWidth="2" opacity="0.6" />
    </g>
  );
}
