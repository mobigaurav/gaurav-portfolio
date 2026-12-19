import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { FaGithub, FaLinkedinIn, FaMedium } from "react-icons/fa";
import { apps } from "@/lib/apps";
import { site } from "@/lib/site";
import { ContactForm } from "@/components/contact-form";
import { AppIcon } from "@/components/app-ui";
import { PageHero } from "@/components/section";

export const metadata: Metadata = {
  title: "Contact",
  description: "Work with Gaurav Kumar, or get help with one of his apps.",
};

const channels = [
  { icon: FaLinkedinIn, label: "LinkedIn", value: "in/gauravmobile", href: site.linkedin },
  { icon: FaGithub, label: "GitHub", value: "mobigaurav", href: site.github },
  { icon: FaMedium, label: "Medium", value: "@mobigaurav", href: site.medium },
];

export default function ContactPage() {
  const liveWithSupport = apps.filter((a) => a.status === "live");

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title={
          <>
            Let&apos;s build something <em className="text-dim">careful</em>.
          </>
        }
        lead="Architecture reviews, AI features, a mobile app from zero to both stores — or just a question about one of mine."
      />

      <section className="shell grid gap-10 lg:grid-cols-[1.25fr_0.75fr]">
        <ContactForm topics={["A project or collaboration", "Consulting / architecture", ...liveWithSupport.map((a) => `${a.name} — app help`), "Something else"]} />

        <div className="space-y-4">
          <div className="glass rounded-3xl p-6">
            <p className="eyebrow">Elsewhere</p>
            <ul className="mt-4 divide-y divide-line">
              {channels.map((c) => (
                <li key={c.label}>
                  <a
                    href={c.href}
                    {...(c.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="group flex items-center gap-4 py-3.5"
                  >
                    <span className="grid size-9 place-items-center rounded-full border border-line text-dim group-hover:text-paper">
                      <c.icon className="size-4" />
                    </span>
                    <span className="flex flex-col">
                      <span className="text-xs text-faint">{c.label}</span>
                      <span className="text-sm text-paper">{c.value}</span>
                    </span>
                    <ArrowUpRight className="ml-auto size-4 text-faint group-hover:text-paper" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="glass rounded-3xl p-6">
            <p className="eyebrow">App support</p>
            <p className="mt-3 text-sm leading-6 text-dim">For the fastest help, use the support page for your app.</p>
            <ul className="mt-4 grid gap-2">
              {liveWithSupport.map((app) => {
                const href = app.legalLinks?.support ?? `/apps/${app.slug}/support`;
                const external = href.startsWith("http");
                return (
                  <li key={app.slug}>
                    <Link
                      href={href}
                      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="group flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-white/[0.04]"
                    >
                      <AppIcon app={app} size={32} />
                      <span className="text-sm text-paper">{app.name}</span>
                      <ArrowUpRight className="ml-auto size-4 text-faint group-hover:text-paper" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
