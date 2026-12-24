import { useId } from "react";

export type Mood = "happy" | "cheer" | "think";

const stroke = "stroke-art-ink";

/** Točka the Dalmatian. Decorative: whatever it says is always real text next to it. */
export function Mascot({
  mood = "happy",
  className,
}: {
  mood?: Mood;
  className?: string;
}) {
  const scarfId = useId();
  return (
    <svg viewBox="0 0 204 240" aria-hidden className={className}>
      <Arm path="M146 192q30-8 34-40" />
      {mood === "cheer" && <Arm path="M58 192q-30-8-34-40" />}
      <path
        d="M54 243v-49q0-34 48-34t48 34v49"
        className={`fill-art-white ${stroke}`}
        strokeWidth="5"
      />
      <g className="fill-art-ink">
        <ellipse cx="80" cy="218" rx="8" ry="10" />
        <circle cx="122" cy="226" r="6" />
        <circle cx="131" cy="204" r="4.5" />
      </g>

      <clipPath id={scarfId}>
        <path d={scarf} />
      </clipPath>
      <g clipPath={`url(#${scarfId})`}>
        <rect x="50" y="150" width="110" height="60" className="fill-art-white" />
        {Array.from({ length: 24 }, (_, i) => ({ row: Math.floor(i / 8), column: i % 8 }))
          .filter(({ row, column }) => (row + column) % 2 === 0)
          .map(({ row, column }) => (
            <rect
              key={`${row}-${column}`}
              x={54 + column * 12}
              y={158 + row * 12}
              width="12"
              height="12"
              className="fill-art-red"
            />
          ))}
      </g>
      <path
        d={scarf}
        fill="none"
        className={stroke}
        strokeWidth="4.5"
        strokeLinejoin="round"
      />

      <path
        d="M102 36c36 0 56 24 56 62 0 42-24 70-56 70s-56-28-56-70c0-38 20-62 56-62z"
        className={`fill-art-white ${stroke}`}
        strokeWidth="5"
      />
      <g className="fill-art-ink">
        <circle cx="98" cy="54" r="6.5" />
        <circle cx="114" cy="66" r="4" />
        <circle cx="62" cy="122" r="5" />
        <circle cx="142" cy="128" r="4" />
        <circle cx="70" cy="136" r="3" />
        <path d="M62 48C34 36 14 58 18 92c2 22 16 34 26 24 12-12 8-40 26-60 4-4-2-6-8-8z" />
        <path d="M142 48c28-12 48 10 44 44-2 22-16 34-26 24-12-12-8-40-26-60-4-4 2-6 8-8z" />
      </g>
      <g className="fill-art-blush">
        <circle cx="66" cy="114" r="8" />
        <circle cx="138" cy="114" r="8" />
      </g>
      <Face mood={mood} />
      <path d="M89 118q0-8 13-8t13 8q0 9-13 13-13-4-13-13z" className="fill-art-ink" />
    </svg>
  );
}

const scarf = "M58 158q44 20 88 0q4 12-8 18l-36 22-36-22q-12-6-8-18z";

function Arm({ path }: { path: string }) {
  return (
    <g fill="none" strokeLinecap="round">
      <path d={path} className={stroke} strokeWidth="25" />
      <path d={path} className="stroke-art-white" strokeWidth="16" />
    </g>
  );
}

function Face({ mood }: { mood: Mood }) {
  const line = { fill: "none", strokeLinecap: "round", className: stroke } as const;
  if (mood === "cheer") {
    return (
      <>
        <path d="M70 99q10-14 20 0M114 99q10-14 20 0" strokeWidth="5.5" {...line} />
        <path
          d="M84 134q18 26 36 0z"
          className={`fill-art-mouth ${stroke}`}
          strokeWidth="4"
          strokeLinejoin="round"
        />
      </>
    );
  }
  return (
    <>
      <g className="fill-art-ink">
        <ellipse cx="80" cy="96" rx="7.5" ry="10" />
        <ellipse cx="124" cy="96" rx="7.5" ry="10" />
      </g>
      <g className="fill-art-white">
        <circle cx={mood === "think" ? 80 : 83} cy="91" r="3" />
        <circle cx={mood === "think" ? 124 : 127} cy="91" r="3" />
      </g>
      <path
        d={
          mood === "think"
            ? "M70 82q8-2 16 2M116 74q9-6 18-1"
            : "M70 80q8-7 17-3M117 77q9-4 17 3"
        }
        strokeWidth="4"
        {...line}
      />
      <path
        d={mood === "think" ? "M92 142q10-6 20 0" : "M86 133q8 9 16 0q8 9 16 0"}
        strokeWidth="4.5"
        {...line}
      />
    </>
  );
}
