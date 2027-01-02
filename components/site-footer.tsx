import Link from "next/link";
import { FaGithub, FaLinkedinIn, FaMedium } from "react-icons/fa";
import { apps } from "@/lib/apps";
import { site } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="relative mt-32 border-t border-line">
      <div className="shell grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="max-w-xs">
          <Link href="/" className="flex items-center gap-3">
            <span className="grid size-8 place-items-center rounded-[10px] bg-paper text-[13px] font-semibold text-ink">
              {site.mark}
            </span>
            <span className="text-sm font-medium text-paper">{site.name}</span>
          </Link>
          <p className="mt-4 text-sm leading-6 text-dim">
            A founding studio shipping careful AI products to the App Store, Google Play and the web.
          </p>
          <div className="mt-6 flex gap-2">
            <a href={site.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="grid size-9 place-items-center rounded-full border border-line text-dim transition hover:text-paper">
              <FaGithub className="size-4" />
            </a>
            <a href={site.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="grid size-9 place-items-center rounded-full border border-line text-dim transition hover:text-paper">
              <FaLinkedinIn className="size-4" />
            </a>
            <a href={site.medium} target="_blank" rel="noopener noreferrer" aria-label="Medium" className="grid size-9 place-items-center rounded-full border border-line text-dim transition hover:text-paper">
              <FaMedium className="size-4" />
            </a>
          </div>
        </div>

        <FooterCol title="Apps">
          {apps.map((app) => (
            <FooterLink key={app.slug} href={`/apps/${app.slug}`}>
              {app.name}
              {app.status === "building" && <span className="ml-2 text-[10px] tracking-wider text-faint uppercase">Soon</span>}
            </FooterLink>
          ))}
        </FooterCol>

        <FooterCol title="Studio">
          <FooterLink href="/apps">All apps</FooterLink>
          <FooterLink href="/founder">Founder</FooterLink>
          <FooterLink href="/blog">Writing</FooterLink>
          <FooterLink href="/contact">Contact</FooterLink>
          <FooterLink href={site.resume}>Résumé</FooterLink>
        </FooterCol>

        <FooterCol title="Legal & support">
          <FooterLink href="/apps#support">Privacy policies</FooterLink>
          <FooterLink href="/apps#support">Terms of use</FooterLink>
          <FooterLink href="/apps#support">App support</FooterLink>
          <FooterLink href="/apps#support">Delete an account</FooterLink>
        </FooterCol>
      </div>
      <div className="shell flex flex-col gap-2 border-t border-line py-6 text-xs text-faint sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
        <p>Built with Next.js · Designed for every screen.</p>
      </div>
    </footer>
  );
}

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs font-medium tracking-[0.18em] text-faint uppercase">{title}</p>
      <ul className="mt-4 space-y-2.5">{children}</ul>
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="text-sm text-dim transition-colors hover:text-paper">
        {children}
      </Link>
    </li>
  );
}
