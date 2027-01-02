import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Layers } from "lucide-react";
import { site } from "@/lib/site";
import { Reveal } from "@/components/reveal";
import { PageHero, SectionHeading } from "@/components/section";

export const metadata: Metadata = {
  title: "Founder",
  description: `${site.founder.name}, founder of ${site.name}. Solution architect and AI + mobile engineer.`,
};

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

export default function FounderPage() {
  return (
    <>
      <PageHero
        eyebrow="Founder"
        title={
          <>
            {site.founder.name}
          </>
        }
        lead={`Founder of ${site.name}. ${site.founder.role.replace("Founder · ", "")}.`}
      />

      <section className="shell grid gap-14 pb-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <Reveal className="relative">
          {/* Founder photo — uncomment when the new portrait is ready.
          <div className="relative mx-auto aspect-[4/5] max-w-sm overflow-hidden rounded-[2rem] border border-line">
            <Image src="/profile.jpg" alt={site.founder.name} fill sizes="(min-width: 1024px) 400px, 80vw" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-transparent" />
            <div className="absolute inset-x-5 bottom-5">
              <p className="text-lg font-semibold text-paper">{site.founder.name}</p>
              <p className="text-sm text-dim">{site.founder.role}</p>
            </div>
          </div>
          */}
          <div className="relative mx-auto max-w-sm rounded-[2rem] border border-line bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-8">
            <span className="grid size-14 place-items-center rounded-2xl bg-paper text-lg font-semibold text-ink">{site.mark}</span>
            <p className="mt-6 text-lg font-semibold text-paper">{site.founder.name}</p>
            <p className="mt-1 text-sm text-dim">{site.founder.role}</p>
          </div>
          <div className="glow -bottom-10 left-1/2 -z-10 h-56 w-72 -translate-x-1/2 bg-violet-500/20" />
        </Reveal>

        <div>
          <SectionHeading
            eyebrow={site.name}
            title={
              <>
                Architect by trade. <em className="text-dim">Maker</em> by habit.
              </>
            }
          />
          <Reveal delay={80} className="mt-6 space-y-4 text-base leading-7 text-dim">
            <p>
              Gaurav has spent his career designing systems that have to work — native iOS and Android apps, cloud
              backends, and lately the AI layers that sit between them. He builds intelligent apps across Swift,
              Kotlin, React, React Native, Python and AWS.
            </p>
            <p>
              The apps on this site are where that practice lives: every one designed, engineered, shipped and
              supported from the vector index to the App Store screenshot. NoventraLabs is the company those
              products now sit under.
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
            <Link href="/contact" className="btn btn-ghost">
              Get in touch <ArrowRight className="size-4" />
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
