import type { FC, SVGProps } from "react";

interface SoliderMarkProps extends SVGProps<SVGSVGElement> {
  /** Eski chaqiruvlar bilan moslik uchun; belgi har ikki mavzuda bir xil. */
  theme?: "dark" | "light";
  scale?: number;
}

/** Solider belgisi: tahlil blankasidagi qatorlar va belgilangan topilma. */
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
    <rect width="512" height="512" rx="112" fill="#3B2FC4" />
    <path
      d="M136 156h240M136 256h136M136 356h240"
      stroke="#fff"
      strokeWidth="44"
      strokeLinecap="round"
    />
    <circle cx="368" cy="256" r="48" fill="#FF5C7C" />
  </svg>
);
