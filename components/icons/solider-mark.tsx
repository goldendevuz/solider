import type { FC, SVGProps } from "react";

interface SoliderMarkProps extends SVGProps<SVGSVGElement> {
  /** Eski chaqiruvlar bilan moslik uchun; belgi har ikki mavzuda bir xil. */
  theme?: "dark" | "light";
  scale?: number;
}

/** Solider belgisi: o'zbek bayrog'i ranglaridagi qalqon va tasdiq belgisi. */
export const SoliderMark: FC<SoliderMarkProps> = ({
  scale = 1,
  theme: _theme,
  ...props
}) => (
  <svg
    width={189 * scale}
    height={189 * scale}
    viewBox="0 0 512 512"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    role="img"
    aria-label="Solider"
    {...props}
  >
    <defs>
      <linearGradient
        id="solider-bg"
        x1="64"
        y1="48"
        x2="456"
        y2="464"
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#0099B5" />
        <stop offset="1" stopColor="#1EB53A" />
      </linearGradient>
      <linearGradient
        id="solider-tick"
        x1="190"
        y1="210"
        x2="330"
        y2="320"
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#0B6E86" />
        <stop offset="1" stopColor="#127A2A" />
      </linearGradient>
    </defs>
    <rect width="512" height="512" rx="116" fill="url(#solider-bg)" />
    <path
      d="M256 92 394 144v112c0 84-58 146-138 176-80-30-138-92-138-176V144L256 92Z"
      fill="#fff"
    />
    <path
      d="m192 262 46 46 82-96"
      stroke="url(#solider-tick)"
      strokeWidth="30"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
