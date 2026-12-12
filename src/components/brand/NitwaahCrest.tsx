import { cn } from "@/lib/utils";

interface NitwaahCrestProps {
  className?: string;
  size?: number;
}

/**
 * Architectural crest stylized directly after the NIT Warangal Main Building:
 * sweeping slanted sky-blue tower, curved cobalt balcony drum, white wing
 * colonnades, and rooftop tricolor spark.
 */
export function NitwaahCrest({ className, size = 36 }: NitwaahCrestProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <rect
        x="2.5"
        y="2.5"
        width="43"
        height="43"
        rx="10"
        fill="#F3F8FD"
        stroke="#2563A8"
        strokeOpacity="0.2"
        strokeWidth="1.2"
      />
      {/* Left & Right White Colonnade Wings */}
      <path
        d="M8 36V25H16M32 25H40V36M7 36H41"
        stroke="#2563A8"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Slanted NITW Main Central Tower Sweep */}
      <path
        d="M16 36V15.5L32 11.5V36"
        fill="#CFE6FA"
        stroke="#2563A8"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Iconic Curved Cobalt Balcony Drum */}
      <path
        d="M17.5 22.5C21.5 24 26.5 24 30.5 22.5V27.5C26.5 29 21.5 29 17.5 27.5V22.5Z"
        fill="#2563A8"
      />
      {/* Rooftop Flag Mast & Saffron Spark */}
      <path d="M24 13.5V7.5" stroke="#1A477D" strokeWidth="1.3" strokeLinecap="round" />
      <rect x="24" y="7.5" width="4.5" height="2.6" rx="0.5" fill="#D96B27" />
    </svg>
  );
}
