import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { Feed } from "feed";
import { fileURLToPath } from "url";

// Required for __dirname in ES module
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 🔧 Paths
const BLOG_DIR = path.join(__dirname, "../content/blog");
const PUBLIC_DIR = path.join(__dirname, "../public");

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://gaurav-portfolio-gaurav-kumars-projects-4cec24f5.vercel.app";
const AUTHOR = {
  name: "NoventraLabs",
  link: SITE_URL,
};

const feed = new Feed({
  title: "NoventraLabs — Writing",
  description: "Case studies and engineering deep-dives on AI, mobile and AWS.",
  id: SITE_URL,
  link: SITE_URL,
  language: "en",
  favicon: `${SITE_URL}/favicon.ico`,
  copyright: `© ${new Date().getFullYear()} NoventraLabs`,
  updated: new Date(),
  generator: "Next.js RSS generator",
  author: AUTHOR,
});

const posts = fs
  .readdirSync(BLOG_DIR)
  .filter((filename) => /\.mdx?$/.test(filename))
  .map((filename) => {
    const { content, data } = matter(fs.readFileSync(path.join(BLOG_DIR, filename), "utf8"));
    return { slug: filename.replace(/\.mdx?$/, ""), content, data };
  })
  .sort((a, b) => String(b.data.date).localeCompare(String(a.data.date)));

posts.forEach(({ slug, content, data }) => {
  feed.addItem({
    title: data.title || slug,
    id: `${SITE_URL}/blog/${slug}`,
    link: `${SITE_URL}/blog/${slug}`,
    description: data.description || content.slice(0, 140),
    category: data.category ? [{ name: data.category }] : undefined,
    date: new Date(data.date || Date.now()),
    author: [AUTHOR],
  });
});

fs.writeFileSync(path.join(PUBLIC_DIR, "rss.xml"), feed.rss2());
console.log("✅ RSS feed generated at /public/rss.xml");
