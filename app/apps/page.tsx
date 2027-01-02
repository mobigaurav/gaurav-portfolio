import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import { apps, appLegalLinks, earlierWork } from "@/lib/apps";
import { AppIcon, StatusPill, brandStyle } from "@/components/app-ui";
import { Reveal } from "@/components/reveal";
import { PageHero, SectionHeading } from "@/components/section";

export const metadata: Metadata = {
  title: "Apps",
  description:
    "Vedic AI, Arogya AI, Memory Book+, Mind Pulse+ and what's next — features, store links, privacy policies, terms and support in one place.",
};

export default function AppsPage() {
  return (
    <>
      <PageHero
        eyebrow="The apps"
        title={
          <>
            Every app, <em className="text-dim">one</em> home.
          </>
        }
        lead="Features, downloads, privacy policies, terms and support for everything NoventraLabs ships — kept together so you never have to hunt for a link."
      />

      <section className="shell">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {apps.map((app, i) => (
            <Reveal key={app.slug} delay={(i % 3) * 80}>
              <Link
                href={`/apps/${app.slug}`}
                style={brandStyle(app)}
                className="glass card-lift group relative flex h-full flex-col overflow-hidden rounded-3xl p-7"
              >
                <div
                  className="glow -top-24 -right-24 size-64 opacity-50 transition-opacity duration-500 group-hover:opacity-90"
                  style={{ background: app.theme.glow }}
                />
                <div className="relative flex items-start justify-between">
                  <AppIcon app={app} size={64} />
                  <StatusPill app={app} />
                </div>
                <h2 className="relative mt-8 text-xl font-semibold text-paper">{app.name}</h2>
                <p className="relative mt-1 text-xs text-faint">{app.category}</p>
                <p className="relative mt-4 text-sm leading-6 text-dim">{app.tagline}</p>
                <div className="relative mt-6 flex flex-wrap gap-1.5">
                  {app.platforms.map((p) => (
                    <span key={p} className="chip">
                      {p}
                    </span>
                  ))}
                </div>
                <span className="relative mt-auto inline-flex items-center gap-2 pt-8 text-sm font-medium text-paper">
                  {app.status === "live" ? "View app" : "Follow the build"}
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="support" className="scroll-mt-24 pt-32">
        <div className="shell">
          <SectionHeading
            eyebrow="Support & legal"
            title="Policies, terms and help — for every app."
            lead="These are the canonical links used by the App Store and Google Play listings."
          />
          <Reveal className="mt-12 overflow-hidden rounded-3xl border border-line">
            <ul className="divide-y divide-line">
              {apps
                .filter((a) => appLegalLinks(a).length > 0)
                .map((app) => (
                  <li key={app.slug} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:gap-6 sm:px-7">
                    <Link href={`/apps/${app.slug}`} className="flex min-w-48 items-center gap-3">
                      <AppIcon app={app} size={36} />
                      <span className="text-sm font-medium text-paper">{app.name}</span>
                    </Link>
                    <div className="flex flex-wrap gap-2 sm:ml-auto">
                      {appLegalLinks(app).map((link) => (
                        <a
                          key={link.label}
                          href={link.href}
                          {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                          className="inline-flex items-center gap-1 rounded-full border border-line px-3.5 py-1.5 text-[13px] text-dim transition-colors hover:border-white/25 hover:text-paper"
                        >
                          {link.label}
                          {link.external && <ArrowUpRight className="size-3" />}
                        </a>
                      ))}
                    </div>
                  </li>
                ))}
            </ul>
          </Reveal>
        </div>
      </section>

      <section className="pt-32">
        <div className="shell">
          <SectionHeading eyebrow="Earlier work" title="Where some of it started." />
          <div className="mt-12 grid gap-4 md:grid-cols-2">
            {earlierWork.map((p, i) => (
              <Reveal key={p.name} delay={i * 80}>
                <a
                  href={p.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass card-lift group flex h-full flex-col rounded-2xl p-6"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-semibold text-paper">{p.name}</h3>
                    <FaGithub className="size-4 text-faint transition-colors group-hover:text-paper" />
                  </div>
                  <p className="mt-3 text-sm leading-6 text-dim">{p.body}</p>
                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {p.stack.map((s) => (
                      <span key={s} className="chip">
                        {s}
                      </span>
                    ))}
                  </div>
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
