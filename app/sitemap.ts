import type { MetadataRoute } from "next";
import { apps } from "@/lib/apps";
import { getPosts } from "@/lib/blog";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string) => `${site.url}${path}`;
  const appPages = apps.flatMap((app) => [
    url(`/apps/${app.slug}`),
    ...(app.privacy ? [url(`/apps/${app.slug}/privacy`)] : []),
    ...(app.terms ? [url(`/apps/${app.slug}/terms`)] : []),
    ...(app.deleteAccount ? [url(`/apps/${app.slug}/delete-account`)] : []),
    ...(app.support && !app.legalLinks?.support ? [url(`/apps/${app.slug}/support`)] : []),
  ]);
  return [
    url("/"),
    url("/apps"),
    url("/founder"),
    url("/blog"),
    url("/contact"),
    url("/policies/pulsemind/privacy"),
    url("/policies/pulsemind/terms"),
    ...appPages,
    ...getPosts().map((p) => url(`/blog/${p.slug}`)),
  ].map((u) => ({ url: u }));
}
