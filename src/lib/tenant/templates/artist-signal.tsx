import { phoneWhatsappUrl } from "@/domain/waitlist";
import type { SiteTemplateProps } from "@/lib/tenant/templates/types";
import { MixCover } from "@/lib/tenant/templates/mix-cover";
import { SiteReveal } from "@/lib/tenant/templates/reveal";

function formatEventDate(date: string) {
  return new Intl.DateTimeFormat("es-CR", {
    day: "2-digit",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

const PLATFORM_LABEL = {
  youtube: "YouTube",
  soundcloud: "SoundCloud",
} as const;

export function ArtistSignal({ site }: SiteTemplateProps) {
  const profile = site.profile;
  const nextEvent = profile.events?.[0];
  const featuredMix = profile.mixes?.[0];
  const fallbackCover =
    profile.heroPhoto || profile.photos?.[0] || "/images/dj/dj-hero.jpg";
  const eventAction = nextEvent?.ticketUrl
    ? nextEvent.ticketUrl
    : profile.email
      ? `mailto:${profile.email}`
      : profile.phone
        ? phoneWhatsappUrl(profile.phone)
        : profile.links.instagram;

  if (!featuredMix && !nextEvent) return null;

  return (
    <section
      aria-label={`Destacados de ${profile.displayName}`}
      className="relative mx-auto w-full min-w-0 max-w-6xl px-5 py-6 sm:px-8 md:px-12"
    >
      <SiteReveal yOffset={14}>
        <div
          className={
            featuredMix && nextEvent
              ? "grid min-w-0 gap-3 sm:grid-cols-2"
              : "grid min-w-0"
          }
        >
          {featuredMix ? (
            <a
              href={featuredMix.url}
              target="_blank"
              rel="noreferrer"
              className="pressable site-card group flex min-h-20 items-center justify-between gap-4 rounded-2xl border border-[var(--site-card-border)] bg-[var(--site-surface)] p-3.5 pr-4 text-[var(--site-fg)]"
            >
              <div className="flex min-w-0 items-center gap-3.5">
                <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl ring-1 ring-black/10">
                  <MixCover mix={featuredMix} fallbackSrc={fallbackCover} />
                </span>
                <div className="min-w-0">
                  <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--site-muted)]">
                    Set destacado
                  </span>
                  <strong className="mt-0.5 block truncate text-base font-medium tracking-tight">
                    {featuredMix.title}
                  </strong>
                  <span className="mt-0.5 block font-mono text-[11px] uppercase tracking-wider text-[var(--site-muted)]">
                    {PLATFORM_LABEL[featuredMix.platform]}
                  </span>
                </div>
              </div>
              <span
                aria-hidden="true"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--site-card-border)] bg-[var(--site-bg)] transition-transform duration-200 group-hover:scale-105"
              >
                <svg
                  className="ml-0.5 h-3.5 w-3.5 fill-current"
                  viewBox="0 0 24 24"
                >
                  <polygon points="6 4 20 12 6 20 6 4" />
                </svg>
              </span>
            </a>
          ) : null}

          {nextEvent ? (
            eventAction ? (
              <a
                href={eventAction}
                target={nextEvent.ticketUrl || !profile.email ? "_blank" : undefined}
                rel={nextEvent.ticketUrl || !profile.email ? "noreferrer" : undefined}
                className="pressable site-card group flex min-h-20 items-center justify-between gap-4 rounded-2xl border border-[var(--site-ticket-border)] bg-[var(--site-ticket-bg)] px-5 py-3.5 text-[var(--site-ticket-fg)]"
              >
                <div className="min-w-0">
                  <span
                    className="block font-mono text-[10px] uppercase tracking-[0.2em] tabular-nums"
                    style={{ color: "var(--site-ticket-muted)" }}
                  >
                    Próxima fecha / {formatEventDate(nextEvent.date)}
                  </span>
                  <strong className="mt-0.5 block truncate text-base font-semibold tracking-tight">
                    {nextEvent.venue}
                  </strong>
                  <span
                    className="mt-0.5 block truncate text-xs"
                    style={{ color: "var(--site-ticket-muted)" }}
                  >
                    {nextEvent.location}
                  </span>
                </div>
                <div
                  className="flex shrink-0 items-center border-l border-dashed pl-4"
                  style={{ borderColor: "var(--site-ticket-border)" }}
                >
                  <span className="inline-flex h-9 items-center rounded-full border border-[var(--site-ticket-border)] px-3.5 font-mono text-[10px] uppercase tracking-wider transition-transform duration-200 group-hover:-translate-y-0.5">
                    {nextEvent.ticketUrl ? "Entradas ↗" : "Consultar"}
                  </span>
                </div>
              </a>
            ) : (
              <div className="flex min-h-20 items-center justify-between gap-4 rounded-2xl border border-[var(--site-ticket-border)] bg-[var(--site-ticket-bg)] px-5 py-3.5 text-[var(--site-ticket-fg)]">
                <div className="min-w-0">
                  <span
                    className="block font-mono text-[10px] uppercase tracking-[0.2em] tabular-nums"
                    style={{ color: "var(--site-ticket-muted)" }}
                  >
                    Próxima fecha / {formatEventDate(nextEvent.date)}
                  </span>
                  <strong className="mt-0.5 block truncate text-base font-semibold tracking-tight">
                    {nextEvent.venue}
                  </strong>
                  <span
                    className="mt-0.5 block truncate text-xs"
                    style={{ color: "var(--site-ticket-muted)" }}
                  >
                    {nextEvent.location}
                  </span>
                </div>
              </div>
            )
          ) : null}
        </div>
      </SiteReveal>
    </section>
  );
}
