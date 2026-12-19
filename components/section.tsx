import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/reveal";

export function SectionHeading({
  eyebrow,
  title,
  lead,
  align = "left",
  className,
}: {
  eyebrow: string;
  title: ReactNode;
  lead?: ReactNode;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <Reveal className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      <p className="eyebrow">
        <span className="h-px w-6 bg-white/25" />
        {eyebrow}
      </p>
      <h2 className="display mt-5 text-4xl text-paper sm:text-5xl md:text-[3.5rem]">{title}</h2>
      {lead && <p className="mt-5 text-base leading-7 text-dim sm:text-lg">{lead}</p>}
    </Reveal>
  );
}

export function PageHero({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  lead?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="noise relative overflow-hidden pt-36 pb-16 sm:pt-44">
      <div className="grid-bg pointer-events-none absolute inset-0" />
      <div className="glow -top-40 left-1/2 h-[420px] w-[720px] -translate-x-1/2 opacity-60" style={{ background: "var(--brand-glow)" }} />
      <div className="shell relative">
        <Reveal>
          <p className="eyebrow">
            <span className="h-px w-6 bg-white/25" />
            {eyebrow}
          </p>
          <h1 className="display mt-6 max-w-4xl text-5xl text-paper sm:text-6xl md:text-7xl">{title}</h1>
          {lead && <p className="mt-6 max-w-2xl text-lg leading-8 text-dim">{lead}</p>}
          {children}
        </Reveal>
      </div>
    </section>
  );
}
