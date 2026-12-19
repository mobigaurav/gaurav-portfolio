import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { FaMedium } from "react-icons/fa";
import { getApp } from "@/lib/apps";
import { formatDate, type PostMeta } from "@/lib/blog";
import type { MediumPost } from "@/lib/medium";
import { AppIcon, brandStyle } from "@/components/app-ui";
import { cn } from "@/lib/utils";

function Cover({ post, large }: { post: PostMeta; large?: boolean }) {
  const app = post.app ? getApp(post.app) : undefined;
  const caseStudy = post.category === "Case study" && app;

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border border-line",
        large ? "aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[340px]" : "aspect-[16/9]",
      )}
      style={app ? brandStyle(app) : undefined}
    >
      <div
        className="absolute inset-0"
        style={{
          background: caseStudy
            ? `radial-gradient(120% 90% at 15% 10%, ${app.theme.glow}, transparent 60%), radial-gradient(90% 80% at 100% 100%, color-mix(in oklab, ${app.theme.accent2} 22%, transparent), transparent 60%), #0d0d12`
            : "radial-gradient(120% 90% at 15% 10%, rgba(255,255,255,0.07), transparent 60%), #0d0d12",
        }}
      />
      <div className="grid-bg absolute inset-0 opacity-60" />
      <div className="absolute inset-0 flex flex-col justify-between p-5">
        <span className="chip w-fit bg-black/30 backdrop-blur">{post.category}</span>
        {caseStudy ? (
          <div className="flex items-end justify-between gap-4">
            <p className={cn("display leading-none text-paper", large ? "text-5xl sm:text-6xl" : "text-3xl")}>{app.name}</p>
            <AppIcon app={app} size={large ? 72 : 48} className="transition-transform duration-500 group-hover:-rotate-6" />
          </div>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {post.tags.slice(0, 3).map((t) => (
              <span key={t} className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-dim">
                {t}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function FeaturedPost({ post }: { post: PostMeta }) {
  return (
    <Link href={`/blog/${post.slug}`} className="group card-lift grid gap-8 rounded-3xl border border-line bg-white/[0.02] p-4 sm:p-5 lg:grid-cols-[1.15fr_1fr]">
      <Cover post={post} large />
      <div className="flex flex-col justify-center p-2 sm:p-4">
        <p className="eyebrow">Featured case study</p>
        <h3 className="display mt-4 text-3xl text-paper sm:text-4xl">{post.title}</h3>
        <p className="mt-4 text-base leading-7 text-dim">{post.description}</p>
        <p className="mt-6 flex items-center gap-2 text-sm text-faint">
          {formatDate(post.date)} · {post.readingMinutes} min read
          <ArrowUpRight className="ml-auto size-5 text-paper transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </p>
      </div>
    </Link>
  );
}

export function PostCard({ post }: { post: PostMeta }) {
  return (
    <Link href={`/blog/${post.slug}`} className="group card-lift flex h-full flex-col rounded-3xl border border-line bg-white/[0.02] p-3">
      <Cover post={post} />
      <div className="flex flex-1 flex-col p-3 pt-5">
        <h3 className="text-lg leading-snug font-semibold text-paper">{post.title}</h3>
        <p className="mt-2 line-clamp-3 text-sm leading-6 text-dim">{post.description}</p>
        <p className="mt-auto flex items-center gap-2 pt-5 text-xs text-faint">
          {formatDate(post.date)} · {post.readingMinutes} min read
          <ArrowUpRight className="ml-auto size-4 text-dim transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-paper" />
        </p>
      </div>
    </Link>
  );
}

export function PostRow({ post }: { post: PostMeta }) {
  return (
    <Link href={`/blog/${post.slug}`} className="group grid gap-3 py-7 sm:grid-cols-[140px_1fr_auto] sm:items-baseline sm:gap-8">
      <span className="text-sm text-faint tabular-nums">{formatDate(post.date)}</span>
      <span>
        <span className="block text-xl leading-snug font-semibold text-paper">{post.title}</span>
        <span className="mt-2 block max-w-2xl text-sm leading-6 text-dim">{post.description}</span>
        {post.tags.length > 0 && (
          <span className="mt-3 flex flex-wrap gap-1.5">
            {post.tags.slice(0, 4).map((t) => (
              <span key={t} className="rounded-full border border-line px-2 py-0.5 font-mono text-[11px] text-faint">
                {t}
              </span>
            ))}
          </span>
        )}
      </span>
      <span className="inline-flex items-center gap-1.5 text-sm text-faint group-hover:text-paper">
        {post.readingMinutes} min
        <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </span>
    </Link>
  );
}

export function MediumCard({ post }: { post: MediumPost }) {
  return (
    <a
      href={post.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group card-lift flex h-full flex-col rounded-3xl border border-line bg-white/[0.02] p-3"
    >
      <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-line bg-[#0d0d12]">
        {post.image ? (
          <Image
            src={post.image}
            alt=""
            fill
            sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
            className="object-cover opacity-90 transition duration-700 group-hover:scale-[1.04] group-hover:opacity-100"
          />
        ) : (
          <div className="grid-bg absolute inset-0 grid place-items-center">
            <FaMedium className="size-12 text-white/15" />
          </div>
        )}
        <span className="chip absolute top-3 left-3 bg-black/50 backdrop-blur">
          <FaMedium className="size-3.5" /> Medium
        </span>
      </div>
      <div className="flex flex-1 flex-col p-3 pt-5">
        <h3 className="text-lg leading-snug font-semibold text-paper">{post.title}</h3>
        {post.excerpt && <p className="mt-2 line-clamp-3 text-sm leading-6 text-dim">{post.excerpt}</p>}
        <p className="mt-auto flex items-center gap-2 pt-5 text-xs text-faint">
          {formatDate(post.date)} · {post.readingMinutes} min read
          <ArrowUpRight className="ml-auto size-4 text-dim transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-paper" />
        </p>
      </div>
    </a>
  );
}
