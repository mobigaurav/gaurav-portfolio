"use client";

import { useEffect, useState } from "react";
import type { Heading } from "@/lib/blog";
import { cn } from "@/lib/utils";

export function TableOfContents({ headings }: { headings: Heading[] }) {
  const [active, setActive] = useState(headings[0]?.id);

  useEffect(() => {
    const nodes = headings.map((h) => document.getElementById(h.id)).filter((n): n is HTMLElement => Boolean(n));
    let frame = 0;
    const update = () => {
      frame = 0;
      const passed = nodes.filter((n) => n.getBoundingClientRect().top < 140);
      setActive((passed.at(-1) ?? nodes[0])?.id);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [headings]);

  return (
    <nav aria-label="On this page">
      <p className="eyebrow">On this page</p>
      <ul className="mt-4 space-y-1 border-l border-line">
        {headings.map((h) => (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              className={cn(
                "-ml-px block border-l py-1.5 pl-4 text-[13px] leading-5 transition-colors",
                active === h.id ? "border-[var(--brand)] text-paper" : "border-transparent text-faint hover:text-dim",
              )}
            >
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
