import fs from "fs";
import path from "path";
import matter from "gray-matter";

const BLOG_DIR = path.join(process.cwd(), "content/blog");

export type PostCategory = "Case study" | "Engineering";

export type PostMeta = {
  slug: string;
  title: string;
  description: string;
  date: string;
  category: PostCategory;
  app?: string;
  tags: string[];
  featured: boolean;
  order: number;
  readingMinutes: number;
};

export type Heading = { id: string; text: string };

const postFile = (slug: string) =>
  ["mdx", "md"].map((ext) => path.join(BLOG_DIR, `${slug}.${ext}`)).find((file) => fs.existsSync(file));

function readMeta(file: string): PostMeta {
  const slug = path.basename(file).replace(/\.mdx?$/, "");
  const { data, content } = matter(fs.readFileSync(file, "utf8"));
  return {
    slug,
    title: String(data.title ?? slug),
    description: String(data.description ?? ""),
    date: String(data.date ?? ""),
    category: data.category === "Case study" ? "Case study" : "Engineering",
    app: data.app ? String(data.app) : undefined,
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    featured: Boolean(data.featured),
    order: Number(data.order ?? 99),
    readingMinutes: Math.max(1, Math.round(content.split(/\s+/).length / 230)),
  };
}

export function getPosts(): PostMeta[] {
  return fs
    .readdirSync(BLOG_DIR)
    .filter((file) => /\.mdx?$/.test(file))
    .map((file) => readMeta(path.join(BLOG_DIR, file)))
    .sort((a, b) => b.date.localeCompare(a.date) || a.order - b.order);
}

export function getPost(slug: string) {
  const file = postFile(slug);
  if (!file) return null;
  const { content } = matter(fs.readFileSync(file, "utf8"));
  const body = content.replace(/^\s*#\s+.+\n/, "");
  return { meta: readMeta(file), body, format: file.endsWith(".mdx") ? ("mdx" as const) : ("md" as const) };
}

export function getCaseStudy(appSlug: string) {
  return getPosts().find((p) => p.category === "Case study" && p.app === appSlug);
}

/** Mirrors rehype-slug (github-slugger) for plain-text headings. */
export function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s/g, "-");
}

export function getHeadings(markdown: string): Heading[] {
  const withoutCode = markdown.replace(/```[\s\S]*?```/g, "");
  return [...withoutCode.matchAll(/^##\s+(.+)$/gm)].map(([, raw]) => {
    const text = raw.replace(/[*_`]/g, "").replace(/\[(.+?)\]\(.+?\)/g, "$1").trim();
    return { id: slugify(text), text };
  });
}

export function formatDate(iso: string) {
  if (!iso) return "";
  return new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
