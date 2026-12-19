import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import rehypePrettyCode from "rehype-pretty-code";
import { getApp } from "@/lib/apps";
import { formatDate, getHeadings, getPost, getPosts } from "@/lib/blog";
import { site } from "@/lib/site";
import { AppIcon, brandStyle, StoreButtons } from "@/components/app-ui";
import { PostCard } from "@/components/post-card";
import { TableOfContents } from "@/components/toc";

type Props = { params: Promise<{ slug: string }> };

const neutralBrand = { "--brand": "#e4e4e7", "--brand-2": "#a1a1aa", "--brand-glow": "rgba(161,161,170,0.18)" } as CSSProperties;

export function generateStaticParams() {
  return getPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  const { title, description, date, tags } = post.meta;
  return {
    title,
    description,
    keywords: tags,
    alternates: { canonical: `/blog/${post.meta.slug}` },
    openGraph: { type: "article", title, description, publishedTime: date, url: `${site.url}/blog/${post.meta.slug}` },
  };
}

export default async function BlogPost({ params }: Props) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  const { meta, body, format } = post;
  const app = meta.app ? getApp(meta.app) : undefined;
  const headings = getHeadings(body);
  const related = getPosts()
    .filter((p) => p.slug !== meta.slug)
    .sort((a, b) => Number(b.category === meta.category) - Number(a.category === meta.category))
    .slice(0, 3);

  return (
    <article className="relative overflow-x-clip pt-32 sm:pt-40" style={app ? brandStyle(app) : neutralBrand}>
      <div className="glow -top-40 left-1/2 h-[360px] w-[640px] -translate-x-1/2 opacity-50" style={{ background: "var(--brand-glow)" }} />

      <header className="relative mx-auto max-w-3xl px-5 sm:px-8">
        <Link href="/blog" className="inline-flex items-center gap-1.5 text-sm text-faint hover:text-paper">
          <ArrowLeft className="size-4" /> All writing
        </Link>
        <div className="mt-10 flex flex-wrap items-center gap-2">
          <span className="chip">{meta.category}</span>
          {app && (
            <Link href={`/apps/${app.slug}`} className="chip hover:text-paper">
              <AppIcon app={app} size={16} /> {app.name}
            </Link>
          )}
          <span className="text-sm text-faint">
            {formatDate(meta.date)} · {meta.readingMinutes} min read
          </span>
        </div>
        <h1 className="display mt-6 text-4xl text-paper sm:text-6xl">{meta.title}</h1>
        {meta.description && <p className="mt-6 text-lg leading-8 text-dim">{meta.description}</p>}
      </header>

      <div className="relative mx-auto mt-14 grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-12 px-5 sm:px-8 lg:grid-cols-[minmax(0,1fr)_220px]">
        <div className="article-prose prose sm:prose-lg prose-invert mx-auto w-full max-w-3xl min-w-0 border-t border-line pt-12 lg:mx-0 lg:ml-auto">
          <MDXRemote
            source={body}
            options={{
              mdxOptions: {
                format,
                remarkPlugins: [remarkGfm],
                rehypePlugins: [rehypeSlug, [rehypePrettyCode, { theme: "github-dark-dimmed", keepBackground: false }]],
              },
            }}
          />
        </div>
        {headings.length > 2 && (
          <aside className="hidden lg:block">
            <div className="sticky top-28 pt-12">
              <TableOfContents headings={headings} />
            </div>
          </aside>
        )}
      </div>

      {app && (
        <div className="relative mx-auto mt-20 max-w-3xl px-5 sm:px-8">
          <div className="ring-brand relative overflow-hidden rounded-3xl border border-line bg-white/[0.02] p-8">
            <div className="glow -top-20 -right-10 h-56 w-56 opacity-70" style={{ background: "var(--brand-glow)" }} />
            <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
              <AppIcon app={app} size={72} />
              <div className="flex-1">
                <p className="text-xl font-semibold text-paper">{app.name}</p>
                <p className="mt-1 text-sm leading-6 text-dim">{app.tagline}</p>
              </div>
            </div>
            <div className="relative mt-6 flex flex-wrap items-center gap-3">
              {app.status === "live" ? (
                <StoreButtons app={app} size="sm" />
              ) : (
                <Link href="/contact" className="btn btn-brand">
                  Ask for early access
                </Link>
              )}
              <Link href={`/apps/${app.slug}`} className="btn btn-ghost">
                About {app.name} <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </div>
      )}

      <section className="shell relative mt-28">
        <div className="flex items-end justify-between gap-6">
          <h2 className="display text-3xl text-paper sm:text-4xl">Keep reading</h2>
          <Link href="/blog" className="text-sm text-dim hover:text-paper">
            All writing →
          </Link>
        </div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((p) => (
            <PostCard key={p.slug} post={p} />
          ))}
        </div>
      </section>
    </article>
  );
}
