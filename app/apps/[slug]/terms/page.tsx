import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { apps, getApp } from "@/lib/apps";
import { LegalBody, LegalShell } from "@/components/legal-shell";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return apps.filter((a) => a.terms).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const app = getApp((await params).slug);
  return app ? { title: `Terms of Use — ${app.name}`, description: `The terms for using ${app.name}.` } : {};
}

export default async function TermsPage({ params }: Props) {
  const app = getApp((await params).slug);
  if (!app?.terms) notFound();
  return (
    <LegalShell app={app} title="Terms of Use" updated={app.terms.updated} current="Terms">
      <LegalBody doc={app.terms} />
    </LegalShell>
  );
}
