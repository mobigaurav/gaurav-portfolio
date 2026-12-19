"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { site } from "@/lib/site";

const nav = [
  { href: "/apps", label: "Apps" },
  { href: "/#about", label: "About" },
  { href: "/blog", label: "Writing" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-500",
        scrolled || open ? "border-b border-line bg-ink/70 backdrop-blur-xl" : "border-b border-transparent",
      )}
    >
      <div className="shell flex h-16 items-center justify-between">
        <Link href="/" className="group flex items-center gap-3" aria-label="Gaurav Kumar — home">
          <span className="relative grid size-8 place-items-center overflow-hidden rounded-[10px] bg-paper text-[13px] font-semibold tracking-tight text-ink">
            GK
          </span>
          <span className="text-sm font-medium tracking-tight text-paper">
            Gaurav Kumar
            <span className="ml-2 hidden text-faint sm:inline">/ apps</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {nav.map((item) => {
            const active =
              item.href === "/apps"
                ? pathname.startsWith("/apps")
                : item.href !== "/#about" && pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-full px-3.5 py-2 text-[13px] transition-colors",
                  active ? "bg-white/[0.07] text-paper" : "text-dim hover:text-paper",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <a href={site.resume} target="_blank" rel="noopener noreferrer" className="btn btn-ghost h-9 px-4 text-[13px]">
            Résumé
          </a>
          <Link href="/contact" className="btn btn-primary h-9 px-4 text-[13px]">
            Let&apos;s talk <ArrowUpRight className="size-3.5" />
          </Link>
        </div>

        <button
          type="button"
          className="grid size-10 place-items-center rounded-full text-paper md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {open && (
        <div className="shell pb-6 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-3 text-base text-paper hover:bg-white/[0.05]"
              >
                {item.label}
              </Link>
            ))}
            <a
              href={site.resume}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl px-3 py-3 text-base text-paper hover:bg-white/[0.05]"
            >
              Résumé
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
