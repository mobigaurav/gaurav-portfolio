import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <section className="noise relative flex min-h-[80vh] items-center overflow-hidden pt-24">
      <div className="grid-bg pointer-events-none absolute inset-0" />
      <div className="shell relative text-center">
        <p className="eyebrow justify-center">404</p>
        <h1 className="display mt-6 text-6xl text-paper sm:text-8xl">
          Page not <em className="text-dim">found</em>.
        </h1>
        <p className="mx-auto mt-6 max-w-md text-dim">The link may be old, or the page may have moved into an app&apos;s home.</p>
        <div className="mt-10 flex justify-center gap-3">
          <Link href="/" className="btn btn-primary">
            Go home
          </Link>
          <Link href="/apps" className="btn btn-ghost">
            Browse apps <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
