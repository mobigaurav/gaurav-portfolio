import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight, BookOpenText, ChevronRight, Info, LifeBuoy } from "lucide-react";
import { apps, appLegalLinks, getApp } from "@/lib/apps";
import { getCaseStudy } from "@/lib/blog";
import { AppIcon, AppVisual, PhoneFrame, PhoneScreen, StatusPill, StoreButtons, brandStyle } from "@/components/app-ui";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return apps.map((app) => ({ slug: app.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const app = getApp((await params).slug);
  if (!app) return {};
  return {
    title: `${app.name} — ${app.tagline}`,
    description: app.summary,
    openGraph: { title: app.name, description: app.summary, images: app.icon ? [app.icon] : undefined },
  };
}

export default async function AppPage({ params }: Props) {
  const app = getApp((await params).slug);
  if (!app) notFound();

  const legal = appLegalLinks(app);
  const others = apps.filter((a) => a.slug !== app.slug);
  const supportHref = app.legalLinks?.support ?? (app.support ? `/apps/${app.slug}/support` : undefined);
  const caseStudy = getCaseStudy(app.slug);

  return (
    <div style={brandStyle(app)}>
      {/* Hero */}
      <section className="noise relative overflow-hidden pt-28 sm:pt-32">
        <div className="grid-bg pointer-events-none absolute inset-0" />
        <div className="glow -top-32 right-0 h-[520px] w-[520px] opacity-80" style={{ background: app.theme.glow }} />
        <div className="glow top-1/2 -left-40 h-[360px] w-[360px] opacity-40" style={{ background: app.theme.glow }} />

        <div className="shell relative">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-faint">
            <Link href="/apps" className="hover:text-paper">
              Apps
            </Link>
            <ChevronRight className="size-3" />
            <span className="text-dim">{app.name}</span>
          </nav>

          <div className="grid items-center gap-10 pb-10 lg:grid-cols-[1.05fr_0.95fr]">
            <Reveal className="pt-10 lg:pt-0">
              <div className="flex items-center gap-4">
                <AppIcon app={app} size={72} />
                <div className="flex flex-col items-start gap-2">
                  <StatusPill app={app} />
                  <span className="text-xs text-faint">{app.category}</span>
                </div>
              </div>
              <h1 className="display mt-8 text-6xl text-paper sm:text-7xl md:text-8xl">{app.name}</h1>
              <p className="display mt-4 text-2xl sm:text-3xl" style={{ color: app.theme.accent }}>
                <em>{app.tagline}</em>
              </p>
              <p className="mt-6 max-w-xl text-lg leading-8 text-dim">{app.summary}</p>

              <div className="mt-9">
                {app.status === "live" ? (
                  <StoreButtons app={app} />
                ) : (
                  <Link href="/contact" className="btn btn-brand h-12 px-6">
                    Ask for early access <ArrowRight className="size-4" />
                  </Link>
                )}
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-2">
                <span className="text-xs text-faint">{app.status === "live" ? "Available on" : "Coming to"}</span>
                {app.platforms.map((p) => (
                  <span key={p} className="chip">
                    {p}
                  </span>
                ))}
              </div>
            </Reveal>

            <Reveal delay={120}>
              <AppVisual app={app} priority />
            </Reveal>
          </div>
        </div>
      </section>

      {/* Highlights */}
      <section className="border-y border-line">
        <div className="shell grid divide-y divide-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {app.highlights.map((h, i) => (
            <Reveal key={h.label} delay={i * 80} className="px-2 py-10 sm:px-8 sm:first:pl-0">
              <p className="display text-4xl sm:text-5xl" style={{ color: i === 0 ? app.theme.accent : undefined }}>
                {h.value}
              </p>
              <p className="mt-2 text-sm text-dim">{h.label}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Story */}
      <section className="pt-28">
        <div className="shell grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <SectionHeading
            eyebrow="Why it exists"
            title={
              <>
                Built for a <em className="text-dim">real</em> problem.
              </>
            }
          />
          <Reveal delay={80} className="space-y-5 text-lg leading-8 text-dim lg:pt-12">
            {app.story.map((p) => (
              <p key={p.slice(0, 24)}>{p}</p>
            ))}
          </Reveal>
        </div>
      </section>

      {/* Features */}
      <section className="pt-28">
        <div className="shell">
          <SectionHeading eyebrow="Features" title={<>What {app.name} does.</>} />
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {app.features.map((f, i) => (
              <Reveal key={f.title} delay={(i % 3) * 80} className="glass card-lift group relative overflow-hidden rounded-2xl p-7">
                <div
                  className="glow -top-16 -right-16 size-40 opacity-0 transition-opacity duration-500 group-hover:opacity-70"
                  style={{ background: app.theme.glow }}
                />
                <span
                  className="relative grid size-11 place-items-center rounded-xl"
                  style={{
                    background: `color-mix(in oklab, ${app.theme.accent} 14%, transparent)`,
                    color: app.theme.accent,
                    boxShadow: `inset 0 0 0 1px color-mix(in oklab, ${app.theme.accent} 28%, transparent)`,
                  }}
                >
                  <f.icon className="size-5" />
                </span>
                <h3 className="relative mt-6 text-base font-semibold text-paper">{f.title}</h3>
                <p className="relative mt-2 text-sm leading-6 text-dim">{f.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Screens */}
      {app.screens && app.screens.length > 1 && (
        <section className="pt-28">
          <div className="shell">
            <SectionHeading eyebrow="Inside the app" title="Designed to be used every day." />
          </div>
          <div className="relative mt-12">
            <div className="glow top-1/2 left-1/2 h-72 w-[70%] -translate-x-1/2 -translate-y-1/2 opacity-60" style={{ background: app.theme.glow }} />
            <div className="shell relative flex snap-x snap-mandatory gap-6 overflow-x-auto pb-6 sm:justify-center">
              {app.screens.map((s, i) => (
                <Reveal key={s.src} delay={i * 100} className="snap-center">
                  <PhoneFrame className="w-[220px] sm:w-[250px]">
                    <PhoneScreen src={s.src} alt={s.alt} />
                  </PhoneFrame>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* How it works */}
      {app.howItWorks && (
        <section className="pt-28">
          <div className="shell">
            <SectionHeading eyebrow="How it works" title="Answers you can check." />
            <ol className="mt-12 grid gap-4 md:grid-cols-4">
              {app.howItWorks.map((step, i) => (
                <Reveal as="li" key={step.title} delay={i * 80} className="relative rounded-2xl border border-line p-6">
                  <span className="display text-5xl" style={{ color: app.theme.accent }}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-5 text-base font-semibold text-paper">{step.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-dim">{step.body}</p>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* Plans */}
      {app.plans && (
        <section className="pt-28">
          <div className="shell">
            <SectionHeading eyebrow="Plans" title="Start free. Upgrade when it earns it." />
            <div className={`mt-12 grid gap-4 ${app.plans.length === 2 ? "max-w-4xl md:grid-cols-2" : "md:grid-cols-3"}`}>
              {app.plans.map((plan, i) => {
                const featured = i === app.plans!.length - 1;
                return (
                  <Reveal
                    key={plan.name}
                    delay={i * 80}
                    className={`relative overflow-hidden rounded-2xl p-7 ${featured ? "ring-brand bg-white/[0.05]" : "glass"}`}
                  >
                    {featured && (
                      <div className="glow -top-20 -right-10 size-48 opacity-60" style={{ background: app.theme.glow }} />
                    )}
                    <p className="relative text-sm font-medium text-dim">{plan.name}</p>
                    <p className="display relative mt-3 text-4xl text-paper">{plan.price}</p>
                    <p className="relative mt-4 text-sm leading-6 text-dim">{plan.body}</p>
                  </Reveal>
                );
              })}
            </div>
            <p className="mt-4 text-xs text-faint">Purchases are handled by the store you buy from. Prices may vary by region.</p>
          </div>
        </section>
      )}

      {/* Stack */}
      <section className="pt-28">
        <div className="shell">
          <Reveal className="glass rounded-3xl p-8 sm:p-10">
            <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
              <div className="max-w-xs">
                <p className="eyebrow">Built with</p>
                <p className="mt-4 text-sm leading-6 text-dim">
                  The stack behind {app.name}, chosen for the job rather than the hype.
                </p>
                {caseStudy && (
                  <Link href={`/blog/${caseStudy.slug}`} className="btn btn-ghost mt-6 h-10 px-4 text-sm">
                    <BookOpenText className="size-4" /> How it was built
                  </Link>
                )}
              </div>
              <div className="flex max-w-2xl flex-wrap gap-2">
                {app.stack.map((s) => (
                  <span key={s} className="rounded-full border border-line bg-white/[0.03] px-3.5 py-1.5 text-[13px] text-paper/85">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Support & legal */}
      <section className="pt-6">
        <div className="shell grid gap-4 md:grid-cols-[1.2fr_0.8fr]">
          <Reveal className="relative overflow-hidden rounded-3xl border border-line p-8 sm:p-10">
            <div className="glow -right-20 -bottom-20 size-64 opacity-50" style={{ background: app.theme.glow }} />
            <LifeBuoy className="relative size-6" style={{ color: app.theme.accent }} />
            <h2 className="relative mt-5 text-2xl font-semibold text-paper">Need help with {app.name}?</h2>
            <p className="relative mt-3 max-w-md text-sm leading-6 text-dim">
              {app.support?.blurb ?? "Questions, feedback or an idea for what it should do next — I read everything."}
            </p>
            <div className="relative mt-7">
              {supportHref ? (
                <a
                  href={supportHref}
                  {...(supportHref.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="btn btn-brand"
                >
                  Contact support <ArrowRight className="size-4" />
                </a>
              ) : (
                <Link href="/contact" className="btn btn-brand">
                  Get in touch <ArrowRight className="size-4" />
                </Link>
              )}
            </div>
          </Reveal>
          {legal.length > 0 && (
            <Reveal delay={80} className="glass rounded-3xl p-8 sm:p-10">
              <p className="eyebrow">Legal</p>
              <ul className="mt-5 divide-y divide-line">
                {legal.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="group flex items-center justify-between py-3 text-sm text-dim transition-colors hover:text-paper"
                    >
                      {link.label}
                      {link.external ? (
                        <ArrowUpRight className="size-4" />
                      ) : (
                        <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                      )}
                    </a>
                  </li>
                ))}
              </ul>
            </Reveal>
          )}
        </div>

        {app.disclaimer && (
          <div className="shell mt-6">
            <p className="flex items-start gap-2.5 text-xs leading-5 text-faint">
              <Info className="mt-0.5 size-3.5 shrink-0" />
              {app.disclaimer}
            </p>
          </div>
        )}
      </section>

      {/* More apps */}
      <section className="pt-28">
        <div className="shell">
          <div className="flex items-end justify-between gap-6">
            <SectionHeading eyebrow="More from the studio" title="Other apps." />
            <Link href="/apps" className="btn btn-ghost hidden sm:inline-flex">
              All apps <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {others.map((other, i) => (
              <Reveal key={other.slug} delay={i * 60}>
                <Link
                  href={`/apps/${other.slug}`}
                  className="glass card-lift group flex items-center gap-4 rounded-2xl p-4"
                >
                  <AppIcon app={other} size={48} />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-paper">{other.name}</p>
                    <p className="truncate text-xs text-faint">{other.category}</p>
                  </div>
                  <ArrowRight className="ml-auto size-4 shrink-0 text-faint transition-all group-hover:translate-x-0.5 group-hover:text-paper" />
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
