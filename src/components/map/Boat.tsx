import { Mascot } from "@/components/art/Mascot";

/** The mascot sails next to the lesson that comes next. */
export function Boat({ className }: { className?: string }) {
  return (
    <div aria-hidden className={className}>
      <div className="w-36 motion-safe:animate-bob">
        <Mascot className="mx-auto w-24" />
        <svg viewBox="0 0 170 60" className="relative -mt-9 w-full">
          <path
            d="M6 10h158q-8 38-34 38H42Q16 48 6 10z"
            className="fill-art-red stroke-art-ink"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          <path d="M12 24h146" className="stroke-art-white" strokeWidth="6" />
          <path
            d="M2 54q14-9 28 0t28 0 28 0 28 0 28 0 28 0"
            fill="none"
            className="stroke-art-foam"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
}
