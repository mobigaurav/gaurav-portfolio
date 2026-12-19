import snapshot from "@/content/medium.json";

export const MEDIUM_PROFILE = "https://medium.com/@mobigaurav";
const FEED_URL = "https://medium.com/feed/@mobigaurav";

export type MediumPost = {
  title: string;
  url: string;
  date: string;
  tags: string[];
  image: string | null;
  excerpt: string;
  readingMinutes: number;
};

const decode = (s: string) =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

const tag = (xml: string, name: string) => {
  const m = xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`));
  return m ? decode(m[1]).trim() : "";
};

function parseFeed(xml: string): MediumPost[] {
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, item]) => {
    const content = tag(item, "content:encoded");
    const image = content.match(/<img[^>]+src="(https:\/\/cdn-images-1\.medium\.com[^"]+)"/)?.[1] ?? null;
    const paragraphs = [...content.matchAll(/<p>([\s\S]*?)<\/p>/g)].map((m) => decode(m[1].replace(/<[^>]+>/g, "")).trim());
    let excerpt = (paragraphs.find((p) => p.length > 80) ?? "").replace(/^[*_\s]+|[*_\s]+$/g, "");
    if (excerpt.length > 220) excerpt = `${excerpt.slice(0, 217).replace(/\s+\S*$/, "")}…`;
    const words = content.replace(/<[^>]+>/g, " ").split(/\s+/).length;
    return {
      title: tag(item, "title"),
      url: tag(item, "link").split("?")[0],
      date: new Date(tag(item, "pubDate")).toISOString().slice(0, 10),
      tags: [...item.matchAll(/<category>([\s\S]*?)<\/category>/g)].map((m) => decode(m[1])).slice(0, 3),
      image,
      excerpt,
      readingMinutes: Math.max(1, Math.round(words / 230)),
    };
  });
}

/** Live feed (refreshed daily), merged over the committed snapshot so older posts never disappear. */
export async function getMediumPosts(): Promise<MediumPost[]> {
  let live: MediumPost[] = [];
  try {
    const res = await fetch(FEED_URL, { next: { revalidate: 86400 } });
    if (res.ok) live = parseFeed(await res.text());
  } catch {
    live = [];
  }
  const byUrl = new Map<string, MediumPost>();
  for (const post of [...(snapshot as MediumPost[]), ...live]) byUrl.set(post.url, post);
  return [...byUrl.values()].sort((a, b) => b.date.localeCompare(a.date));
}
