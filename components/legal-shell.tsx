import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { appLegalLinks, type AppEntry, type LegalDoc } from "@/lib/apps";
import { AppIcon, brandStyle } from "@/components/app-ui";

export function LegalShell({
  app,
  title,
  updated,
  current,
  children,
}: {
  app: AppEntry;
  title: string;
  updated?: string;
  current: string;
  children: ReactNode;
}) {
  const links = appLegalLinks(app);
  return (
    <div style={brandStyle(app)} className="relative overflow-hidden">
      <div className="glow -top-40 right-0 h-[420px] w-[520px] opacity-50" style={{ background: app.theme.glow }} />
      <div className="shell relative grid gap-12 pt-32 sm:pt-36 lg:grid-cols-[220px_1fr] lg:gap-16">
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <Link href={`/apps/${app.slug}`} className="group inline-flex items-center gap-3">
            <AppIcon app={app} size={40} />
            <span className="flex flex-col">
              <span className="text-sm font-medium text-paper">{app.name}</span>
              <span className="inline-flex items-center gap-1 text-xs text-faint group-hover:text-dim">
                <ArrowLeft className="size-3" /> Back to app
              </span>
            </span>
          </Link>
          <nav aria-label={`${app.name} legal`} className="mt-8 flex flex-wrap gap-1 lg:flex-col">
            {links.map((link) => {
              const active = link.label === current;
              return (
                <a
                  key={link.label}
                  href={link.href}
                  {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm transition-colors ${
                    active ? "bg-white/[0.07] text-paper" : "text-dim hover:text-paper"
                  }`}
                >
                  {link.label}
                  {link.external && <ArrowUpRight className="size-3" />}
                </a>
              );
            })}
          </nav>
        </aside>

        <article className="max-w-2xl">
          <p className="eyebrow">{app.name}</p>
          <h1 className="display mt-4 text-5xl text-paper sm:text-6xl">{title}</h1>
          {updated && <p className="mt-4 text-sm text-faint">Last updated {updated}</p>}
          <div className="hairline mt-8" />
          <div className="legal-prose mt-2">{children}</div>
        </article>
      </div>
    </div>
  );
}

export function LegalBody({ doc }: { doc: LegalDoc }) {
  return (
    <>
      {doc.intro && <p className="mt-8">{doc.intro}</p>}
      {doc.sections.map((s, i) => (
        <section key={s.title}>
          <h2>
            <span className="mr-3 text-faint tabular-nums">{String(i + 1).padStart(2, "0")}</span>
            {s.title}
          </h2>
          {Array.isArray(s.body) ? s.body.map((p) => <p key={p.slice(0, 24)}>{p}</p>) : <p>{s.body}</p>}
        </section>
      ))}
    </>
  );
}
