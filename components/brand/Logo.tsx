import { cn } from "@/lib/utils";

type LogoVariant =
  | "primary"
  | "horizontal"
  | "stacked"
  | "reversed"
  | "mark"
  | "markMono";

const SOURCES: Record<LogoVariant, string> = {
  primary: "/brand/cmm-logo-primary.svg",
  horizontal: "/brand/cmm-logo-horizontal.svg",
  stacked: "/brand/cmm-logo-stacked.svg",
  reversed: "/brand/cmm-logo-reversed.svg",
  mark: "/brand/cmm-mark.svg",
  markMono: "/brand/cmm-mark-mono.svg",
};

// Square, wordmark-free variants get a 1:1 default; lockups size by height.
const MARK_VARIANTS = new Set<LogoVariant>(["mark", "markMono"]);

type LogoProps = {
  variant?: LogoVariant;
  className?: string;
  "aria-label"?: string;
};

export function Logo({
  variant = "primary",
  className,
  "aria-label": ariaLabel = "ClinicalMatchMate",
}: LogoProps) {
  const isMark = MARK_VARIANTS.has(variant);

  return (
    // First-party, trusted SVG — rendered via a plain <img> (no next/image
    // dangerouslyAllowSVG, no extra deps). alt="" + role/aria-label so screen
    // readers announce the brand exactly once.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={SOURCES[variant]}
      alt=""
      role="img"
      aria-label={ariaLabel}
      loading="eager"
      decoding="async"
      className={cn(isMark ? "h-8 w-8" : "h-8 w-auto", className)}
    />
  );
}

export type { LogoVariant, LogoProps };
