import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { FaApple, FaGooglePlay } from "react-icons/fa";
import { Globe } from "lucide-react";
import type { AppEntry } from "@/lib/apps";
import { cn } from "@/lib/utils";
import { ConceptScreen } from "@/components/concept-screens";

export function brandStyle(app: AppEntry): CSSProperties {
  return {
    "--brand": app.theme.accent,
    "--brand-2": app.theme.accent2,
    "--brand-glow": app.theme.glow,
  } as CSSProperties;
}

export function AppIcon({ app, size = 56, className }: { app: AppEntry; size?: number; className?: string }) {
  const radius = Math.round(size * 0.235);
  return (
    <span
      className={cn("relative inline-grid shrink-0 place-items-center overflow-hidden", className)}
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        background: app.theme.iconBg,
        boxShadow: `0 0 0 1px rgba(255,255,255,0.08), 0 12px 32px -12px ${app.theme.glow}`,
      }}
    >
      {app.icon ? (
        <Image src={app.icon} alt={`${app.name} icon`} width={size * 2} height={size * 2} className="size-full object-cover" />
      ) : (
        <span
          className="display text-transparent"
          style={{
            fontSize: size * 0.5,
            background: `linear-gradient(135deg, ${app.theme.accent}, ${app.theme.accent2})`,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
          }}
        >
          {app.name.charAt(0)}
        </span>
      )}
    </span>
  );
}

export function StatusPill({ app }: { app: AppEntry }) {
  const live = app.status === "live";
  return (
    <span className="chip">
      <span className="relative flex size-1.5">
        {live && <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400/70" />}
        <span className={cn("relative inline-flex size-1.5 rounded-full", live ? "bg-emerald-400" : "bg-amber-300")} />
      </span>
      {live ? "Live" : "In the workshop"}
    </span>
  );
}

export function StoreButtons({ app, size = "md" }: { app: AppEntry; size?: "sm" | "md" }) {
  const h = size === "sm" ? "h-10 text-[13px]" : "h-12 text-sm";
  return (
    <div className="flex flex-wrap items-center gap-3">
      {app.appStore && (
        <StoreButton href={app.appStore} className={h} icon={<FaApple className="size-[18px]" />} kicker="Download on the" label="App Store" />
      )}
      {app.playStore && (
        <StoreButton href={app.playStore} className={h} icon={<FaGooglePlay className="size-4" />} kicker="Get it on" label="Google Play" />
      )}
      {app.website && (
        <a href={app.website} target="_blank" rel="noopener noreferrer" className={cn("btn btn-ghost px-5", h)}>
          <Globe className="size-4" /> Website
        </a>
      )}
    </div>
  );
}

function StoreButton({
  href,
  icon,
  kicker,
  label,
  className,
}: {
  href: string;
  icon: ReactNode;
  kicker: string;
  label: string;
  className?: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "group inline-flex items-center gap-2.5 rounded-xl border border-white/15 bg-white px-4 text-ink transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_-12px_rgba(255,255,255,0.5)]",
        className,
      )}
    >
      {icon}
      <span className="flex flex-col leading-none">
        <span className="text-[9px] font-medium tracking-wide opacity-70">{kicker}</span>
        <span className="mt-0.5 font-semibold tracking-tight">{label}</span>
      </span>
    </a>
  );
}

export function PhoneFrame({
  children,
  className,
  style,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      className={cn(
        "relative aspect-[9/19.5] w-[240px] rounded-[2.6rem] bg-gradient-to-b from-zinc-700 via-zinc-900 to-zinc-800 p-[9px] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9)]",
        className,
      )}
      style={style}
    >
      <div className="absolute inset-0 rounded-[2.6rem] ring-1 ring-white/10 ring-inset" />
      <div className="relative size-full overflow-hidden rounded-[2.05rem] bg-black">
        {children}
        <div className="absolute top-2 left-1/2 h-[18px] w-[72px] -translate-x-1/2 rounded-full bg-black" />
      </div>
    </div>
  );
}

export function PhoneScreen({ src, alt, priority }: { src: string; alt: string; priority?: boolean }) {
  return <Image src={src} alt={alt} fill sizes="260px" className="object-cover object-top" priority={priority} />;
}

/** Hero composition: one phone in front, the rest fanned behind it. */
export function AppVisual({ app, priority, compact }: { app: AppEntry; priority?: boolean; compact?: boolean }) {
  const screens = app.screens ?? [];
  const phoneW = compact ? "w-[200px] sm:w-[220px]" : "w-[230px] sm:w-[260px]";

  return (
    <div className="relative flex min-h-[460px] items-center justify-center sm:min-h-[540px]" style={brandStyle(app)}>
      <div className="glow inset-x-10 top-16 bottom-16 opacity-80" style={{ background: app.theme.glow }} />

      {screens.length > 1 && (
        <>
          <PhoneFrame
            className={cn(phoneW, "absolute top-1/2 left-1/2 hidden -translate-x-[95%] -translate-y-[46%] -rotate-[8deg] opacity-70 sm:block")}
          >
            <PhoneScreen src={screens[1].src} alt={screens[1].alt} />
          </PhoneFrame>
          {screens[2] && (
            <PhoneFrame
              className={cn(phoneW, "absolute top-1/2 left-1/2 hidden -translate-x-[5%] -translate-y-[46%] rotate-[8deg] opacity-70 sm:block")}
            >
              <PhoneScreen src={screens[2].src} alt={screens[2].alt} />
            </PhoneFrame>
          )}
        </>
      )}

      <PhoneFrame className={cn(phoneW, "relative z-10")}>
        {screens[0] ? (
          <PhoneScreen src={screens[0].src} alt={screens[0].alt} priority={priority} />
        ) : (
          <ConceptScreen app={app} />
        )}
      </PhoneFrame>

      {app.icon && !compact && (
        <div className="float-a absolute right-[6%] bottom-[12%] z-20 hidden md:block" style={{ "--r": "6deg" } as CSSProperties}>
          <AppIcon app={app} size={84} />
        </div>
      )}
    </div>
  );
}
