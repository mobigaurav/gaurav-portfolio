import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Cloud,
  Layers,
  MessageSquareQuote,
  Plus,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { apps, buildingApps, liveApps, type AppEntry } from "@/lib/apps";
import { FaMedium } from "react-icons/fa";
import { getPosts } from "@/lib/blog";
import { site } from "@/lib/site";
import { AppIcon, AppVisual, StatusPill, StoreButtons, brandStyle } from "@/components/app-ui";
import { PostCard } from "@/components/post-card";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section";

const stack = [
  "Swift",
  "SwiftUI",
  "Kotlin",
  "React Native",
  "Expo",
  "Flutter",
  "Ionic + Capacitor",
  "Next.js",
  "React",
  "Angular",
  "TypeScript",
  "Python",
  "FastAPI",
  "LangChain",
  "Amazon Bedrock",
  "OpenAI",
  "pgvector",
  "Pinecone",
  "AWS Lambda",
  "Cognito",
  "PostgreSQL",
  "Firebase",
  "RevenueCat",
];

const principles = [
  {
    icon: MessageSquareQuote,
    title: "Receipts, not vibes",
    body: "Every AI answer is retrieved before it is generated, and shows the source it came from — a verse, a guideline, a framework.",
  },
  {
    icon: ShieldCheck,
    title: "Private by default",
    body: "On-device first. No account until one is genuinely needed. Health data treated like health data. Nothing sold, ever.",
  },
  {
    icon: Smartphone,
    title: "Every store, day one",
    body: "iOS, iPadOS, watchOS and Android from a single team of one — with Siri, widgets and Assistant where they earn their place.",
  },
  {
    icon: Cloud,
    title: "Lean by design",
    body: "Serverless on AWS — API Gateway, Lambda, Neon. Products idle for near zero and scale when people show up.",
  },
];

const capabilities = [
  {
    title: "Mobile",
    items: ["Swift & SwiftUI, watchOS", "Kotlin & Android", "React Native & Expo", "Flutter", "Ionic, Angular & Capacitor", "StoreKit, Play Billing, RevenueCat"],
  },
  {
    title: "AI",
    items: ["Retrieval-augmented generation", "LangChain, Bedrock, OpenAI", "pgvector & Pinecone", "MCP servers", "On-device vision"],
  },
  {
    title: "Cloud & web",
    items: ["AWS Lambda, API Gateway, Cognito", "FastAPI & Python", "Postgres, Mongo, Redis", "Next.js & React", "CI/CD to both app stores"],
  },
];

export default function Home() {
  const posts = getPosts()
    .filter((p) => p.category === "Case study")
    .sort((a, b) => a.order - b.order)
    .slice(0, 3);

  return (
    <>
      <Hero />
      <StackMarquee />

      <section id="apps" className="relative pt-28 sm:pt-36">
        <div className="shell">
          <SectionHeading
            eyebrow="The apps"
            title={
              <>
                One studio. <em className="text-dim">Many</em> small, careful products.
              </>
            }
            lead="Each app answers one question well — and lives here with its features, store links, privacy policy, terms and support. No more scattered microsites."
          />
          <div className="mt-16 flex flex-col gap-8">
            {liveApps.map((app, i) => (
              <AppShowcase key={app.slug} app={app} flip={i % 2 === 1} priority={i === 0} />
            ))}
          </div>
        </div>
      </section>

      <Workshop apps={buildingApps} />

      <section className="pt-32">
        <div className="shell">
          <SectionHeading
            eyebrow="How I build"
            title={
              <>
                Four rules every app <em className="text-dim">ships</em> with.
              </>
            }
          />
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {principles.map((p, i) => (
              <Reveal key={p.title} delay={i * 80} className="glass card-lift rounded-2xl p-6">
                <span className="grid size-10 place-items-center rounded-xl border border-line bg-white/[0.04] text-paper">
                  <p.icon className="size-[18px]" />
                </span>
                <h3 className="mt-6 text-base font-semibold text-paper">{p.title}</h3>
                <p className="mt-2 text-sm leading-6 text-dim">{p.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <About />

      {posts.length > 0 && (
        <section className="pt-32">
          <div className="shell">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <SectionHeading
                eyebrow="Writing"
                title="Notes from the build."
                lead="How each app was built end to end, plus deep-dives on AI, mobile and AWS."
              />
              <Reveal className="flex flex-wrap gap-3">
                <a href={site.medium} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                  <FaMedium className="size-4" /> Medium
                </a>
                <Link href="/blog" className="btn btn-ghost">
                  All writing <ArrowRight className="size-4" />
                </Link>
              </Reveal>
            </div>
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {posts.map((post, i) => (
                <Reveal key={post.slug} delay={i * 80}>
                  <PostCard post={post} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <ClosingCta />
    </>
  );
}

function Hero() {
  return (
    <section className="noise relative overflow-hidden pt-36 pb-20 sm:pt-44">
      <div className="grid-bg pointer-events-none absolute inset-0" />
      <div className="glow -top-24 left-[8%] h-[380px] w-[380px] bg-orange-500/25" />
      <div className="glow top-10 right-[6%] h-[420px] w-[420px] bg-emerald-500/20" />
      <div className="glow top-[340px] left-1/2 h-[300px] w-[640px] -translate-x-1/2 bg-rose-500/15" />

      <div className="shell relative text-center">
        <Reveal>
          <span className="chip mx-auto bg-white/[0.04] py-1.5 pr-3 pl-2 text-[12px]">
            <span className="rounded-full bg-paper px-2 py-0.5 text-[10px] font-semibold text-ink">
              {liveApps.length} live
            </span>
            AI apps on the App Store & Google Play
          </span>
        </Reveal>

        <Reveal delay={80}>
          <h1 className="display mx-auto mt-8 max-w-5xl text-[3.25rem] text-paper sm:text-7xl md:text-[5.5rem]">
            I build AI apps that{" "}
            <em className="text-gradient pr-1" style={{ "--brand": "#fb923c", "--brand-2": "#6cc4a1" } as CSSProperties}>
              earn
            </em>{" "}
            a place on your home screen.
          </h1>
        </Reveal>

        <Reveal delay={160}>
          <p className="mx-auto mt-7 max-w-2xl text-lg leading-8 text-dim">
            I&apos;m Gaurav Kumar — a solution architect and AI + mobile engineer. I design, build and ship products
            for scripture, health, memories, entertainment and bedtime — end to end.
          </p>
        </Reveal>

        <Reveal delay={240} className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Link href="#apps" className="btn btn-primary h-12 px-6">
            Explore the apps <ArrowRight className="size-4" />
          </Link>
          <Link href="/contact" className="btn btn-ghost h-12 px-6">
            Work with me
          </Link>
        </Reveal>

        <Reveal delay={340}>
          <AppDock />
        </Reveal>
      </div>
    </section>
  );
}

function AppDock() {
  return (
    <div className="mx-auto mt-20 w-fit max-w-full">
      <div className="glass flex items-end gap-3 overflow-x-auto rounded-[28px] p-3 sm:gap-4 sm:p-4">
        {apps.map((app, i) => (
          <Link
            key={app.slug}
            href={`/apps/${app.slug}`}
            className="group relative flex flex-col items-center"
            style={{ "--r": `${(i - 2) * 2}deg` } as CSSProperties}
          >
            <span className="transition-transform duration-300 ease-out group-hover:-translate-y-2 group-hover:scale-110">
              <AppIcon app={app} size={64} className={app.status === "building" ? "opacity-80" : undefined} />
            </span>
            <span className="mt-2 text-[11px] whitespace-nowrap text-dim transition-colors group-hover:text-paper">
              {app.name}
            </span>
          </Link>
        ))}
        <Link href="/apps#workshop" className="group flex flex-col items-center">
          <span className="grid size-16 place-items-center rounded-[15px] border border-dashed border-white/20 text-faint transition-all duration-300 group-hover:-translate-y-2 group-hover:border-white/40 group-hover:text-paper">
            <Plus className="size-5" />
          </span>
          <span className="mt-2 text-[11px] whitespace-nowrap text-faint">More soon</span>
        </Link>
      </div>
    </div>
  );
}

function StackMarquee() {
  return (
    <section aria-label="Technologies" className="border-y border-line py-6">
      <div className="marquee overflow-hidden">
        <div className="marquee-track flex w-max gap-10">
          {[...stack, ...stack].map((s, i) => (
            <span key={i} className="flex items-center gap-10 text-sm whitespace-nowrap text-faint">
              {s}
              <span className="size-1 rounded-full bg-white/15" />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

function AppShowcase({ app, flip, priority }: { app: AppEntry; flip: boolean; priority?: boolean }) {
  return (
    <Reveal>
      <article
        style={brandStyle(app)}
        className="group relative overflow-hidden rounded-[2rem] border border-line bg-gradient-to-b from-white/[0.045] to-white/[0.01]"
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-60 transition-opacity duration-700 group-hover:opacity-100"
          style={{
            background: `radial-gradient(60% 70% at ${flip ? "20%" : "80%"} 50%, ${app.theme.glow}, transparent 70%)`,
          }}
        />
        <div className={`relative grid items-center gap-4 lg:grid-cols-2 ${flip ? "lg:[&>*:first-child]:order-2" : ""}`}>
          <div className="p-8 sm:p-12 lg:p-14">
            <div className="flex items-center gap-4">
              <AppIcon app={app} size={60} />
              <div>
                <h3 className="text-xl font-semibold text-paper">{app.name}</h3>
                <p className="mt-0.5 text-xs text-faint">{app.category}</p>
              </div>
              <div className="ml-auto">
                <StatusPill app={app} />
              </div>
            </div>

            <p className="display mt-10 text-3xl text-paper sm:text-4xl">{app.tagline}</p>
            <p className="mt-4 max-w-lg text-[15px] leading-7 text-dim">{app.summary}</p>

            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {app.features.slice(0, 4).map((f) => (
                <li key={f.title} className="flex items-start gap-2.5 text-sm text-paper/90">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full" style={{ background: `color-mix(in oklab, ${app.theme.accent} 18%, transparent)` }}>
                    <Check className="size-3" style={{ color: app.theme.accent }} />
                  </span>
                  {f.title}
                </li>
              ))}
            </ul>

            <div className="mt-10 flex flex-col gap-5">
              <StoreButtons app={{ ...app, website: undefined }} size="sm" />
              <Link
                href={`/apps/${app.slug}`}
                className="inline-flex w-fit items-center gap-2 text-sm font-medium text-paper"
              >
                <span className="border-b border-white/25 pb-0.5 transition-colors group-hover:border-[var(--brand)]">
                  Explore {app.name}
                </span>
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>

          <div className="relative pb-8 lg:pb-0">
            <AppVisual app={app} priority={priority} compact />
          </div>
        </div>
      </article>
    </Reveal>
  );
}

function Workshop({ apps: building }: { apps: AppEntry[] }) {
  return (
    <section id="workshop" className="pt-32">
      <div className="shell">
        <SectionHeading
          eyebrow="In the workshop"
          title={
            <>
              What I&apos;m building <em className="text-dim">next</em>.
            </>
          }
          lead="New products get a home here the day they are announced — and grow into a full page with store links, policies and support when they ship."
        />
        <div className="mt-12 grid gap-4 md:grid-cols-2">
          {building.map((app, i) => (
            <Reveal key={app.slug} delay={i * 80}>
              <Link
                href={`/apps/${app.slug}`}
                style={brandStyle(app)}
                className="glass card-lift group relative flex h-full flex-col overflow-hidden rounded-3xl p-8"
              >
                <div className="glow -top-20 -right-20 size-64 opacity-70" style={{ background: app.theme.glow }} />
                <div className="relative flex items-center gap-4">
                  <AppIcon app={app} size={52} />
                  <div>
                    <h3 className="text-lg font-semibold text-paper">{app.name}</h3>
                    <p className="text-xs text-faint">{app.category}</p>
                  </div>
                  <div className="ml-auto">
                    <StatusPill app={app} />
                  </div>
                </div>
                <p className="display relative mt-8 text-2xl text-paper sm:text-3xl">{app.tagline}</p>
                <p className="relative mt-3 text-sm leading-6 text-dim">{app.summary}</p>
                <span className="relative mt-auto inline-flex items-center gap-2 pt-8 text-sm font-medium text-paper">
                  Follow the build <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            </Reveal>
          ))}
          <Reveal delay={160}>
            <Link
              href="/contact"
              className="card-lift group flex h-full min-h-[280px] flex-col items-start justify-between rounded-3xl border border-dashed border-white/15 p-8 hover:border-white/30"
            >
              <span className="grid size-[52px] place-items-center rounded-[13px] border border-dashed border-white/20 text-faint group-hover:text-paper">
                <Sparkles className="size-5" />
              </span>
              <div>
                <p className="display text-2xl text-paper sm:text-3xl">And more on the way.</p>
                <p className="mt-3 max-w-sm text-sm leading-6 text-dim">
                  Have an idea that deserves a careful app — or want early access to the next one? Say hello.
                </p>
                <span className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-paper">
                  Get in touch <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function About() {
  return (
    <section id="about" className="scroll-mt-20 pt-32">
      <div className="shell grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <Reveal className="relative">
          <div className="relative mx-auto aspect-[4/5] max-w-sm overflow-hidden rounded-[2rem] border border-line">
            <Image src="/profile.jpg" alt="Gaurav Kumar" fill sizes="(min-width: 1024px) 400px, 80vw" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-transparent" />
            <div className="absolute inset-x-5 bottom-5">
              <p className="text-lg font-semibold text-paper">Gaurav Kumar</p>
              <p className="text-sm text-dim">Solution Architect · AI + Mobile</p>
            </div>
          </div>
          <div className="glow -bottom-10 left-1/2 -z-10 h-56 w-72 -translate-x-1/2 bg-violet-500/20" />
        </Reveal>

        <div>
          <SectionHeading
            eyebrow="About"
            title={
              <>
                Architect by trade. <em className="text-dim">Maker</em> by habit.
              </>
            }
          />
          <Reveal delay={80} className="mt-6 space-y-4 text-base leading-7 text-dim">
            <p>
              I&apos;ve spent my career designing systems that have to work — native iOS and Android apps, cloud
              backends, and lately the AI layers that sit between them. I build intelligent apps across Swift,
              Kotlin, React, React Native, Python and AWS.
            </p>
            <p>
              The apps on this site are where I put that into practice: every one designed, engineered, shipped and
              supported by me — from the vector index to the App Store screenshot.
            </p>
          </Reveal>

          <Reveal delay={140} className="mt-10 grid gap-6 sm:grid-cols-3">
            {capabilities.map((c) => (
              <div key={c.title}>
                <p className="flex items-center gap-2 text-sm font-semibold text-paper">
                  <Layers className="size-4 text-faint" /> {c.title}
                </p>
                <ul className="mt-3 space-y-2">
                  {c.items.map((item) => (
                    <li key={item} className="text-sm text-dim">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </Reveal>

          <Reveal delay={200} className="mt-10 flex flex-wrap gap-3">
            <a href={site.resume} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
              Download résumé
            </a>
            <a href={site.linkedin} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
              LinkedIn <ArrowUpRight className="size-4" />
            </a>
            <a href={site.github} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
              GitHub <ArrowUpRight className="size-4" />
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function ClosingCta() {
  return (
    <section className="pt-32">
      <div className="shell">
        <Reveal>
          <div className="noise relative overflow-hidden rounded-[2.5rem] border border-line px-8 py-20 text-center sm:px-16">
            <div className="grid-bg pointer-events-none absolute inset-0" />
            <div className="glow top-0 left-1/4 h-64 w-64 bg-orange-500/25" />
            <div className="glow right-1/4 bottom-0 h-64 w-64 bg-emerald-500/20" />
            <h2 className="display relative mx-auto max-w-3xl text-4xl text-paper sm:text-6xl">
              Have something worth{" "}
              <em className="text-gradient" style={{ "--brand": "#fb923c", "--brand-2": "#6cc4a1" } as CSSProperties}>
                building
              </em>
              ?
            </h2>
            <p className="relative mx-auto mt-5 max-w-xl text-base leading-7 text-dim">
              Architecture reviews, AI features, or a whole app from zero to both stores. I reply to every message.
            </p>
            <div className="relative mt-10 flex flex-wrap justify-center gap-3">
              <Link href="/contact" className="btn btn-primary h-12 px-6">
                Start a conversation <ArrowRight className="size-4" />
              </Link>
              <a href={site.linkedin} target="_blank" rel="noopener noreferrer" className="btn btn-ghost h-12 px-6">
                Connect on LinkedIn <ArrowUpRight className="size-4" />
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
