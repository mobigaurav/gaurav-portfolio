import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { apps, getApp } from "@/lib/apps";
import { ContactForm } from "@/components/contact-form";
import { LegalShell } from "@/components/legal-shell";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return apps.filter((a) => a.support && !a.legalLinks?.support).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const app = getApp((await params).slug);
  return app ? { title: `Support — ${app.name}`, description: `Get help with ${app.name}.` } : {};
}

export default async function SupportPage({ params }: Props) {
  const app = getApp((await params).slug);
  if (!app?.support || app.legalLinks?.support) notFound();
  const { blurb, formUrl } = app.support;

  return (
    <LegalShell app={app} title="Support" current="Support">
      <p className="mt-8">{blurb}</p>

      {formUrl && (
        <div className="mt-6 flex flex-wrap gap-3">
          <a href={formUrl} target="_blank" rel="noopener noreferrer" className="btn btn-brand">
            Open the {app.name} support form <ArrowUpRight className="size-4" />
          </a>
        </div>
      )}

      <h2>{formUrl ? "Or send a message here" : "Send a message"}</h2>
      <div className="mt-4">
        <ContactForm topic={app.name} />
      </div>
    </LegalShell>
  );
}
