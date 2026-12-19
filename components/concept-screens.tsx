import Image from "next/image";
import { ArrowUp, BookOpen, Cast, Heart, Moon, Pause, Search, Sparkles, Timer, Wind } from "lucide-react";
import type { AppEntry } from "@/lib/apps";

export function ConceptScreen({ app }: { app: AppEntry }) {
  switch (app.concept) {
    case "vedic":
      return <VedicScreen app={app} />;
    case "pulse":
      return <PulseScreen />;
    case "dhan":
      return <DhanScreen />;
    case "stream":
      return <StreamScreen />;
    case "story":
      return <StoryScreen />;
    default:
      return null;
  }
}

function StatusBar({ light = true }: { light?: boolean }) {
  return (
    <div className={`flex items-center justify-between px-5 pt-3 text-[10px] font-semibold ${light ? "text-white" : "text-black"}`}>
      <span>9:41</span>
      <span className="flex items-center gap-1">
        <span className="h-[7px] w-3 rounded-[2px] border border-current opacity-80" />
      </span>
    </div>
  );
}

function VedicScreen({ app }: { app: AppEntry }) {
  return (
    <div className="flex size-full flex-col bg-[radial-gradient(120%_70%_at_50%_0%,#5a1f0a_0%,#1d0b06_55%,#0b0504_100%)] text-white">
      <StatusBar />
      <div className="mt-6 flex items-center gap-2 px-4">
        {app.icon && (
          <span className="grid size-7 place-items-center overflow-hidden rounded-lg bg-white">
            <Image src={app.icon} alt="" width={56} height={56} />
          </span>
        )}
        <div className="leading-tight">
          <p className="text-[11px] font-semibold">Vedic AI</p>
          <p className="text-[9px] text-orange-200/70">Ask the scriptures</p>
        </div>
      </div>

      <div className="mt-4 flex flex-1 flex-col gap-2.5 px-3.5">
        <div className="ml-auto max-w-[78%] rounded-2xl rounded-br-md bg-gradient-to-br from-orange-400 to-amber-300 px-3 py-2 text-[10px] leading-snug font-medium text-[#2a1205]">
          What does the Gita say about karma?
        </div>

        <div className="max-w-[92%] rounded-2xl rounded-bl-md border border-orange-200/15 bg-white/[0.06] p-3">
          <p className="text-[12px] leading-snug text-amber-100" lang="sa">
            कर्मण्येवाधिकारस्ते मा फलेषु कदाचन
          </p>
          <p className="mt-2 text-[9.5px] leading-relaxed text-white/75">
            You have a right to your actions, but never to their fruits. Act without attachment to the result — and
            never be attached to inaction.
          </p>
          <div className="mt-2.5 flex flex-wrap gap-1">
            <span className="inline-flex items-center gap-1 rounded-full bg-orange-400/15 px-2 py-0.5 text-[8.5px] font-medium text-orange-200">
              <BookOpen className="size-2.5" /> Bhagavad Gita 2.47
            </span>
            <span className="rounded-full bg-white/[0.07] px-2 py-0.5 text-[8.5px] text-white/60">+2 sources</span>
          </div>
        </div>

        <div className="mt-1 rounded-2xl border border-amber-200/15 bg-gradient-to-br from-amber-300/15 to-orange-500/5 p-3">
          <p className="flex items-center gap-1 text-[8.5px] font-semibold tracking-[0.18em] text-amber-200/80 uppercase">
            <Sparkles className="size-2.5" /> Today&apos;s wisdom card
          </p>
          <p className="mt-1.5 text-[11px] font-semibold">Dharma</p>
          <p className="mt-0.5 text-[9px] leading-relaxed text-white/65">Do the work in front of you, fully, today.</p>
        </div>
      </div>

      <div className="m-3 flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] py-1.5 pr-1.5 pl-3.5">
        <span className="flex-1 text-[10px] text-white/45">Ask about any verse…</span>
        <span className="grid size-6 place-items-center rounded-full bg-gradient-to-br from-orange-400 to-amber-300 text-[#2a1205]">
          <ArrowUp className="size-3" />
        </span>
      </div>
    </div>
  );
}

function PulseScreen() {
  const r = 46;
  const c = 2 * Math.PI * r;
  return (
    <div className="flex size-full flex-col bg-[radial-gradient(110%_60%_at_50%_0%,#1b2b30_0%,#07090d_60%)] text-white">
      <StatusBar />
      <div className="mt-6 px-4">
        <p className="text-[9px] tracking-[0.2em] text-white/45 uppercase">Tonight</p>
        <p className="text-[15px] font-semibold">You&apos;re calmer than usual</p>
      </div>

      <div className="relative mx-auto mt-5 grid size-[128px] place-items-center">
        <svg viewBox="0 0 120 120" className="absolute inset-0 -rotate-90">
          <circle cx="60" cy="60" r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="9" />
          <circle
            cx="60"
            cy="60"
            r={r}
            fill="none"
            stroke="url(#pulseRing)"
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={c * 0.68}
          />
          <defs>
            <linearGradient id="pulseRing" x1="0" x2="1">
              <stop offset="0" stopColor="#5eead4" />
              <stop offset="1" stopColor="#ff5c7a" />
            </linearGradient>
          </defs>
        </svg>
        <div className="text-center">
          <p className="text-[30px] leading-none font-semibold">32</p>
          <p className="mt-1 text-[9px] text-teal-200/80">Stress · Calm</p>
        </div>
      </div>
      <p className="mt-2 text-center text-[9px] text-white/45">vs. your 14-day baseline</p>

      <div className="mx-3.5 mt-4 rounded-2xl border border-white/10 bg-white/[0.04] p-3">
        <svg viewBox="0 0 200 40" className="h-8 w-full">
          <path
            d="M0 22 H50 L58 12 L66 30 L76 4 L86 36 L94 22 H130 L138 14 L146 26 L152 22 H200"
            fill="none"
            stroke="#ff5c7a"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="320"
            strokeDashoffset="320"
            style={{ animation: "pulse-line 2.4s ease-out forwards" }}
          />
        </svg>
        <div className="mt-2 grid grid-cols-3 text-center">
          {[
            ["58 ms", "HRV"],
            ["61", "Resting HR"],
            ["7h 12m", "Sleep"],
          ].map(([v, l]) => (
            <div key={l}>
              <p className="text-[11px] font-semibold">{v}</p>
              <p className="text-[8px] text-white/45">{l}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mx-3.5 mt-auto mb-4 flex items-center gap-3 rounded-2xl bg-gradient-to-r from-[#ff5c7a] to-[#ff8a5c] p-3 text-[#2a0710]">
        <span className="grid size-8 place-items-center rounded-full bg-white/30" style={{ animation: "breathe 5s ease-in-out infinite" }}>
          <Wind className="size-4" />
        </span>
        <div className="leading-tight">
          <p className="text-[11px] font-semibold">Breathe · 2 min</p>
          <p className="text-[9px] opacity-75">Box breathing with sound</p>
        </div>
      </div>
    </div>
  );
}

const channels = [
  { name: "City News 24", group: "News", hue: "from-sky-400 to-indigo-500", fav: true },
  { name: "Wild Planet", group: "Documentary", hue: "from-emerald-400 to-teal-600", fav: false },
  { name: "Stadium One", group: "Sports", hue: "from-amber-300 to-orange-500", fav: true },
  { name: "Cinema Classics", group: "Movies", hue: "from-fuchsia-400 to-violet-600", fav: false },
];

function StreamScreen() {
  return (
    <div className="flex size-full flex-col bg-[#0b0c10] text-white">
      <StatusBar />
      <div className="mt-5 flex items-center justify-between px-4">
        <p className="text-[17px] font-semibold tracking-tight">Stream</p>
        <span className="grid size-6 place-items-center rounded-full bg-white/[0.07] text-violet-300">
          <Cast className="size-3" />
        </span>
      </div>

      <div className="relative mx-3.5 mt-3 overflow-hidden rounded-2xl">
        <div className="aspect-video bg-[radial-gradient(120%_120%_at_20%_10%,#6d4aff_0%,#1b1440_45%,#0b0c10_100%)]" />
        <div className="absolute inset-0 flex flex-col justify-between p-2.5">
          <span className="inline-flex w-fit items-center gap-1 rounded-full bg-black/40 px-1.5 py-0.5 text-[7.5px] font-semibold tracking-wider uppercase backdrop-blur">
            <span className="size-1 rounded-full bg-rose-400" /> Live
          </span>
          <div className="flex items-end justify-between">
            <div className="leading-tight">
              <p className="text-[10.5px] font-semibold">City News 24</p>
              <p className="text-[8px] text-white/60">Casting to Living Room TV</p>
            </div>
            <span className="grid size-6 place-items-center rounded-full bg-white text-[#0b0c10]">
              <Pause className="size-3 fill-current" />
            </span>
          </div>
        </div>
      </div>

      <div className="mx-3.5 mt-3 flex items-center gap-1.5 rounded-xl bg-white/[0.06] px-2.5 py-1.5 text-[9px] text-white/40">
        <Search className="size-3" /> Search 2,418 channels
      </div>
      <div className="mt-2 flex gap-1 overflow-hidden px-3.5">
        {["All", "News", "Sports", "Movies", "Kids"].map((g, i) => (
          <span
            key={g}
            className={`shrink-0 rounded-full px-2 py-0.5 text-[8.5px] font-medium ${i === 0 ? "bg-violet-400 text-[#140c2c]" : "bg-white/[0.06] text-white/60"}`}
          >
            {g}
          </span>
        ))}
      </div>

      <div className="mt-2.5 flex flex-col gap-1.5 px-3.5">
        {channels.map((c) => (
          <div key={c.name} className="flex items-center gap-2.5 rounded-xl border border-white/[0.06] bg-[#17191f] p-2">
            <span className={`size-7 shrink-0 rounded-lg bg-gradient-to-br ${c.hue}`} />
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-[10px] font-semibold">{c.name}</p>
              <p className="text-[8px] text-white/45">{c.group}</p>
            </div>
            <Heart className={`size-3 ${c.fav ? "fill-violet-400 text-violet-400" : "text-white/30"}`} />
          </div>
        ))}
      </div>
    </div>
  );
}

function StoryScreen() {
  return (
    <div className="relative flex size-full flex-col overflow-hidden bg-[radial-gradient(120%_70%_at_50%_0%,#26296b_0%,#111433_55%,#080a1f_100%)] text-white">
      <div className="pointer-events-none absolute inset-0">
        {[
          [18, 14],
          [72, 9],
          [86, 22],
          [40, 6],
          [60, 28],
          [10, 32],
        ].map(([x, y]) => (
          <span key={`${x}-${y}`} className="absolute size-[2px] rounded-full bg-white/70" style={{ left: `${x}%`, top: `${y}%` }} />
        ))}
      </div>
      <StatusBar />
      <div className="relative mt-5 flex items-center justify-between px-4">
        <div className="leading-tight">
          <p className="text-[9px] tracking-[0.2em] text-indigo-200/60 uppercase">Tonight</p>
          <p className="text-[15px] font-semibold">Time to wind down</p>
        </div>
        <Moon className="size-5 fill-amber-200/90 text-amber-200" />
      </div>

      <div className="relative mx-3.5 mt-4 overflow-hidden rounded-2xl border border-white/10">
        <div className="relative h-[92px] overflow-hidden bg-[linear-gradient(160deg,#fcd34d_0%,#f59e0b_25%,#6366f1_70%,#312e81_100%)]">
          <div className="absolute top-5 right-6 size-9 rounded-full bg-amber-100/90 shadow-[0_0_30px_rgba(253,230,138,0.7)]" />
          <div className="absolute -bottom-5 left-0 h-10 w-full rounded-t-[50%] bg-[#1e1b4b]/80" />
        </div>
        <div className="bg-[#14163d] p-2.5">
          <p className="text-[8px] font-semibold tracking-[0.18em] text-amber-200/80 uppercase">Featured story</p>
          <p className="mt-1 text-[11px] font-semibold">The Owl Who Counted Stars</p>
          <p className="mt-0.5 text-[8.5px] text-white/55">Ages 3–5 · 6 min read</p>
        </div>
      </div>

      <div className="relative mx-3.5 mt-2.5 rounded-2xl border border-amber-200/15 bg-gradient-to-br from-amber-300/15 to-indigo-500/10 p-2.5">
        <p className="flex items-center gap-1 text-[8px] font-semibold tracking-[0.18em] text-amber-200/80 uppercase">
          <Sparkles className="size-2.5" /> Create a story
        </p>
        <div className="mt-1.5 flex flex-wrap gap-1">
          {["Ages 3–5", "Kindness", "Short"].map((c) => (
            <span key={c} className="rounded-full bg-white/[0.08] px-1.5 py-0.5 text-[8px] text-white/75">
              {c}
            </span>
          ))}
        </div>
      </div>

      <div className="relative mx-3.5 mt-3">
        <p className="px-0.5 text-[8px] font-semibold tracking-[0.18em] text-indigo-200/60 uppercase">Lullabies</p>
        <div className="mt-1.5 space-y-1.5">
          {[
            ["Moonlit Meadow", "Piano · 4 min", "from-indigo-300 to-violet-400"],
            ["Sleepy Sea", "Waves · 8 min", "from-sky-300 to-indigo-400"],
          ].map(([title, meta, tone]) => (
            <div key={title} className="flex items-center gap-2 rounded-xl bg-white/[0.04] p-1.5">
              <span className={`size-6 rounded-lg bg-gradient-to-br ${tone}`} />
              <div className="leading-tight">
                <p className="text-[9.5px] font-semibold">{title}</p>
                <p className="text-[8px] text-white/50">{meta}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="relative mx-3.5 mt-auto mb-4 flex items-center gap-2.5 rounded-2xl bg-white/[0.07] p-2.5 backdrop-blur">
        <span className="grid size-8 place-items-center rounded-full bg-indigo-300 text-[#111433]">
          <Pause className="size-3.5 fill-current" />
        </span>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-[10px] font-semibold">Twinkle Lullaby · Music box</p>
          <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/10">
            <div className="h-full w-2/5 rounded-full bg-gradient-to-r from-indigo-300 to-amber-200" />
          </div>
        </div>
        <span className="flex items-center gap-0.5 text-[8px] text-white/55">
          <Timer className="size-3" /> 20m
        </span>
      </div>
    </div>
  );
}

function DhanScreen() {
  return (
    <div className="flex size-full flex-col bg-[radial-gradient(110%_60%_at_50%_0%,#1d2a1f_0%,#0a0d0b_60%)] text-white">
      <StatusBar />
      <div className="mt-6 px-4">
        <p className="text-[9px] tracking-[0.2em] text-white/45 uppercase">Your plan</p>
        <p className="text-[15px] font-semibold">On track</p>
      </div>

      <div className="mx-3.5 mt-4 rounded-2xl border border-white/10 bg-white/[0.04] p-3">
        <div className="flex items-baseline justify-between">
          <p className="text-[10px] text-white/70">Home deposit · 2028</p>
          <p className="text-[10px] font-semibold text-emerald-300">68%</p>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-[68%] rounded-full bg-gradient-to-r from-emerald-400 to-[#e9c46a]" />
        </div>
        <div className="mt-3 flex items-baseline justify-between">
          <p className="text-[10px] text-white/70">Emergency fund</p>
          <p className="text-[10px] font-semibold text-[#e9c46a]">4.2 mo</p>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-[70%] rounded-full bg-gradient-to-r from-[#e9c46a] to-amber-200" />
        </div>
      </div>

      <div className="mx-3.5 mt-3 rounded-2xl border border-[#e9c46a]/20 bg-[#e9c46a]/[0.06] p-3">
        <p className="text-[8.5px] font-semibold tracking-[0.18em] text-[#e9c46a]/80 uppercase">Can I afford this?</p>
        <p className="mt-1.5 text-[11px] font-semibold">New laptop · $1,400</p>
        <p className="mt-1 text-[9.5px] leading-relaxed text-white/65">
          Yes. The plan stays on track — the deposit date moves by nine days.
        </p>
      </div>

      <div className="m-3 mt-auto flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] py-1.5 pr-1.5 pl-3.5">
        <span className="flex-1 text-[10px] text-white/45">Ask about your money…</span>
        <span className="grid size-6 place-items-center rounded-full bg-[#e9c46a] text-[#1a1405]">
          <ArrowUp className="size-3" />
        </span>
      </div>
    </div>
  );
}
