import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { apps, getApp } from "@/lib/apps";
import { LegalShell } from "@/components/legal-shell";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return apps.filter((a) => a.deleteAccount).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const app = getApp((await params).slug);
  return app
    ? {
        title: `Delete your ${app.name} account`,
        description: `How to delete your ${app.name} account, and what is removed or kept.`,
      }
    : {};
}

export default async function DeleteAccountPage({ params }: Props) {
  const app = getApp((await params).slug);
  if (!app?.deleteAccount) notFound();
  const doc = app.deleteAccount;

  return (
    <LegalShell app={app} title="Delete your account" current="Delete account">
      <p className="mt-8">{doc.intro}</p>

      <h2>Steps</h2>
      <ol className="!ml-0 !list-none space-y-3">
        {doc.steps.map((step, i) => (
          <li key={step} className="flex items-center gap-4 rounded-xl border border-line bg-white/[0.02] px-4 py-3">
            <span
              className="grid size-7 shrink-0 place-items-center rounded-full text-xs font-semibold text-ink"
              style={{ background: app.theme.accent }}
            >
              {i + 1}
            </span>
            <span className="text-paper">{step}</span>
          </li>
        ))}
      </ol>

      <h2>What is deleted</h2>
      <ul>
        {doc.deleted.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      <h2>What is kept</h2>
      <ul>
        {doc.kept.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      {doc.note && <p className="mt-8 rounded-xl border border-line bg-white/[0.02] p-4">{doc.note}</p>}
    </LegalShell>
  );
}
