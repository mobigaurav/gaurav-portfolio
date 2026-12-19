import type { Metadata } from "next";
import { ArrowUpRight, Rss } from "lucide-react";
import { FaMedium } from "react-icons/fa";
import { getPosts } from "@/lib/blog";
import { getMediumPosts, MEDIUM_PROFILE } from "@/lib/medium";
import { Reveal } from "@/components/reveal";
import { PageHero, SectionHeading } from "@/components/section";
import { FeaturedPost, MediumCard, PostCard, PostRow } from "@/components/post-card";

export const metadata: Metadata = {
  title: "Writing",
  description:
    "End-to-end case studies of how each app was built, engineering deep-dives on AI, mobile and AWS, and articles published on Medium.",
};

export const revalidate = 86400;

export default async function BlogPage() {
  const posts = getPosts();
  const caseStudies = posts.filter((p) => p.category === "Case study").sort((a, b) => a.order - b.order);
  const featured = caseStudies.find((p) => p.featured) ?? caseStudies[0];
  const otherCaseStudies = caseStudies.filter((p) => p !== featured);
  const engineering = posts.filter((p) => p.category === "Engineering");
  const medium = await getMediumPosts();

  const sections = [
    { id: "case-studies", label: "Case studies", count: caseStudies.length },
    { id: "engineering", label: "Engineering", count: engineering.length },
    { id: "medium", label: "On Medium", count: medium.length },
  ];

  return (
    <>
      <PageHero
        eyebrow="Writing"
        title={
          <>
            Notes from the <em className="text-dim">build</em>.
          </>
        }
        lead="How each app was designed and shipped end to end, deep-dives on the technology underneath, and everything I have published on Medium."
      >
        <div className="mt-8 flex flex-wrap gap-2">
          {sections.map((s) => (
            <a key={s.id} href={`#${s.id}`} className="btn btn-ghost h-10 px-4 text-sm">
              {s.label}
              <span className="rounded-full bg-white/[0.08] px-1.5 text-[11px] text-dim tabular-nums">{s.count}</span>
            </a>
          ))}
          <a href="/rss.xml" className="btn btn-ghost h-10 px-4 text-sm" aria-label="RSS feed">
            <Rss className="size-4" />
          </a>
        </div>
      </PageHero>

      <section id="case-studies" className="shell scroll-mt-28">
        <SectionHeading
          eyebrow="Case studies"
          title="How the apps were built"
          lead="Architecture, trade-offs and lessons — one write-up per product, from the first constraint to the store listing."
        />
        {featured && (
          <Reveal className="mt-12">
            <FeaturedPost post={featured} />
          </Reveal>
        )}
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {otherCaseStudies.map((post, i) => (
            <Reveal key={post.slug} delay={(i % 3) * 80}>
              <PostCard post={post} />
            </Reveal>
          ))}
        </div>
      </section>

      <section id="engineering" className="shell scroll-mt-28 pt-28">
        <SectionHeading
          eyebrow="Engineering"
          title="Deep-dives and field guides"
          lead="System design, deployment pipelines, choosing a stack, and working with AI agents — written from production experience."
        />
        <ul className="mt-12 border-t border-line">
          {engineering.map((post, i) => (
            <Reveal as="li" key={post.slug} delay={i * 50} className="border-b border-line">
              <PostRow post={post} />
            </Reveal>
          ))}
        </ul>
      </section>

      <section id="medium" className="shell scroll-mt-28 pt-28">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            eyebrow="On Medium"
            title="Published on Medium"
            lead="RAG in production, AI system design, auth, app shortcuts, cryptography and big data."
          />
          <a href={MEDIUM_PROFILE} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
            <FaMedium className="size-4" /> Follow on Medium <ArrowUpRight className="size-4" />
          </a>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {medium.map((post, i) => (
            <Reveal key={post.url} delay={(i % 3) * 80}>
              <MediumCard post={post} />
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
