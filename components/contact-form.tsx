"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

type Status = "idle" | "sending" | "sent" | "error";

const field =
  "w-full rounded-xl border border-line bg-white/[0.03] px-4 py-3 text-[15px] text-paper placeholder:text-faint transition-colors outline-none focus:border-white/30 focus:bg-white/[0.05]";

export function ContactForm({ topic, topics }: { topic?: string; topics?: string[] }) {
  const [status, setStatus] = useState<Status>("idle");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setStatus("sending");
    try {
      const res = await fetch(site.formspree, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div className="glass flex flex-col items-start gap-4 rounded-3xl p-8">
        <CheckCircle2 className="size-8 text-emerald-400" />
        <h3 className="text-xl font-semibold text-paper">Message sent.</h3>
        <p className="text-sm leading-6 text-dim">Thank you — we&apos;ll get back to you soon, usually within a couple of days.</p>
        <button type="button" onClick={() => setStatus("idle")} className="btn btn-ghost mt-2">
          Send another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="glass space-y-4 rounded-3xl p-6 sm:p-8">
      <input type="hidden" name="_subject" value={topic ? `${topic} support request` : "New message from portfolio"} />
      {topic && <input type="hidden" name="app" value={topic} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-2 block text-xs font-medium text-dim">Name</span>
          <input name="name" required autoComplete="name" placeholder="Your name" className={field} />
        </label>
        <label className="block">
          <span className="mb-2 block text-xs font-medium text-dim">Email</span>
          <input name="email" type="email" required autoComplete="email" placeholder="you@example.com" className={field} />
        </label>
      </div>
      {topics && (
        <label className="block">
          <span className="mb-2 block text-xs font-medium text-dim">About</span>
          <select name="topic" className={cn(field, "appearance-none")} defaultValue={topics[0]}>
            {topics.map((t) => (
              <option key={t} value={t} className="bg-zinc-900">
                {t}
              </option>
            ))}
          </select>
        </label>
      )}
      <label className="block">
        <span className="mb-2 block text-xs font-medium text-dim">Message</span>
        <textarea
          name="message"
          required
          rows={6}
          placeholder={topic ? "What happened, and on which device?" : "Tell us about your idea or question…"}
          className={cn(field, "resize-y")}
        />
      </label>
      <div className="flex flex-col-reverse items-start gap-4 pt-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-faint" aria-live="polite">
          {status === "error" ? (
            <span className="text-red-400">
              Something went wrong. Please try again in a moment, or reach us on LinkedIn.
            </span>
          ) : (
            "Your details are only used to reply to you."
          )}
        </p>
        <button type="submit" disabled={status === "sending"} className="btn btn-primary h-12 px-6 disabled:opacity-60">
          {status === "sending" ? (
            <>
              <Loader2 className="size-4 animate-spin" /> Sending
            </>
          ) : (
            <>
              Send message <ArrowRight className="size-4" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
