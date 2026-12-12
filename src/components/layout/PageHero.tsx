import { type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PageHeroProps {
  eyebrow: string;
  title: string;
  description: string;
  sectionAttr?: Record<string, string>;
  wrapClassName?: string;
  innerClassName?: string;
  children?: ReactNode;
}

/**
 * Shared daylight-sky page header band used across subpages,
 * ensuring consistent spacing below the fixed liquid-glass Navbar.
 */
export function PageHero({
  eyebrow,
  title,
  description,
  sectionAttr,
  wrapClassName,
  innerClassName,
  children,
}: PageHeroProps) {
  return (
    <section
      {...sectionAttr}
      className="bg-[linear-gradient(180deg,#D6EAFC_0%,#EBF5FE_58%,#FFFFFF_100%)] pt-28 pb-10 sm:pt-36 sm:pb-12"
    >
      <div className={cn("nit-wrap", wrapClassName)}>
        <div className={innerClassName}>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D96B27]">
            {eyebrow}
          </p>
          <h1 className="mt-3 font-serif text-4xl leading-tight tracking-tight text-[#08152B] sm:text-5xl">
            {title}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#42556E]">
            {description}
          </p>
          {children}
        </div>
      </div>
    </section>
  );
}
