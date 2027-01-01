import withMDX from "@next/mdx";
import type { NextConfig } from "next";

const withMDXPlugin = withMDX({
  extension: /\.mdx?$/,
});

const nextConfig: NextConfig = {
  pageExtensions: ["ts", "tsx", "mdx"],
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "cdn-images-1.medium.com" }],
  },
  async redirects() {
    return [
      { source: "/projects", destination: "/apps", permanent: true },
      { source: "/projects/pulsemind", destination: "/apps/pulsemind", permanent: true },
      { source: "/projects/:slug", destination: "/apps", permanent: true },
      { source: "/vedic", destination: "/apps/vedic-ai", permanent: false },
      { source: "/arogya", destination: "/apps/arogya-ai", permanent: false },
      { source: "/memorybook", destination: "/apps/memory-book", permanent: false },
      { source: "/mindpulse", destination: "/apps/pulsemind", permanent: false },
      { source: "/dhan", destination: "/apps/dhan-ai", permanent: false },
      { source: "/istreamx", destination: "/apps/istreamx", permanent: false },
      { source: "/truthdare", destination: "/apps/dare-truth", permanent: false },
      { source: "/storyworld", destination: "/apps/story-world", permanent: false },
      { source: "/about", destination: "/founder", permanent: true },
      { source: "/blog/pulsemind", destination: "/blog/how-mind-pulse-was-built", permanent: true },
      { source: "/blog/ai-in-mobile-development", destination: "/blog", permanent: true },
    ];
  },
};

export default withMDXPlugin(nextConfig);
