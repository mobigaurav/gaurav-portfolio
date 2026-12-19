import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { apps, getApp } from "@/lib/apps";
import { LegalBody, LegalShell } from "@/components/legal-shell";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return apps.filter((a) => a.privacy).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const app = getApp((await params).slug);
  return app ? { title: `Privacy Policy — ${app.name}`, description: `How ${app.name} handles your data.` } : {};
}

export default async function PrivacyPage({ params }: Props) {
  const app = getApp((await params).slug);
  if (!app?.privacy) notFound();
  return (
    <LegalShell app={app} title="Privacy Policy" updated={app.privacy.updated} current="Privacy">
      <LegalBody doc={app.privacy} />
    </LegalShell>
  );
}
