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

  const passContent = nextEvent ? (
    <>
      <div className="min-w-0 flex-1 px-5 py-4">
        <div className="flex items-center justify-between gap-2">
          <span
            className="block font-mono text-[10px] uppercase tracking-[0.2em] tabular-nums"
            style={{ color: "var(--site-ticket-muted)" }}
          >
            Próxima fecha / {formatEventDate(nextEvent.date)}
          </span>
          <span
            className="font-mono text-[10px] uppercase tracking-widest sm:hidden"
            style={{ color: "var(--site-ticket-muted)" }}
          >
            Pass
          </span>
        </div>
        <strong className="mt-1 block truncate text-base font-semibold tracking-tight sm:text-[17px]">
          {nextEvent.venue}
        </strong>
        <span
          className="mt-0.5 block truncate text-xs"
          style={{ color: "var(--site-ticket-muted)" }}
        >
          {nextEvent.location}
        </span>
      </div>

      {eventAction ? (
        <div
          className="flex shrink-0 items-center justify-between border-t border-dashed px-5 py-3 sm:w-[128px] sm:flex-col sm:items-center sm:justify-center sm:gap-1.5 sm:border-l sm:border-t-0 sm:px-3 sm:py-4"
          style={{ borderColor: "var(--site-ticket-border)" }}
        >
          <span
            className="hidden font-mono text-[9px] uppercase tracking-[0.22em] sm:block"
            style={{ color: "var(--site-ticket-muted)" }}
          >
            Pass
          </span>
          <span className="inline-flex min-h-9 items-center rounded-full border border-[var(--site-ticket-border)] bg-[var(--site-card-hover)] px-3.5 font-mono text-[10px] uppercase tracking-wider transition-transform duration-200 group-hover:-translate-y-0.5">
            {nextEvent.ticketUrl ? "Entradas ↗" : "Consultar"}
          </span>
        </div>
      ) : null}
    </>
  ) : null;

  return (
    <section
      aria-label={`Destacados de ${profile.displayName}`}
      className="relative mx-auto w-full min-w-0 max-w-6xl px-5 py-6 sm:px-8 md:px-12"
    >
      <SiteReveal yOffset={14}>
        <div
          className={
            featuredMix && nextEvent
              ? "grid min-w-0 gap-3.5 lg:grid-cols-2"
              : "grid min-w-0"
          }
        >
          {featuredMix ? (
            <a
              href={featuredMix.url}
              target="_blank"
              rel="noreferrer"
              className="pressable site-card group flex min-w-0 items-center justify-between gap-3.5 rounded-[20px] border border-[var(--site-card-border)] bg-[var(--site-card-bg)] p-3 pr-4 text-[var(--site-card-fg)]"
            >
              <div className="flex min-w-0 items-center gap-3.5">
                <span className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-xl bg-black/10 ring-1 ring-black/10 sm:w-36">
                  <MixCover mix={featuredMix} fallbackSrc={fallbackCover} priority />
                </span>
                <div className="min-w-0">
                  <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--site-card-muted)]">
                    Set destacado
                  </span>
                  <strong className="mt-1 block truncate text-base font-semibold tracking-tight sm:text-[17px]">
                    {featuredMix.title}
                  </strong>
                  <span className="mt-1 inline-flex items-center rounded-full border border-[var(--site-card-border)] bg-[var(--site-card-hover)] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[var(--site-card-muted)]">
                    {PLATFORM_LABEL[featuredMix.platform]}
                  </span>
                </div>
              </div>
              <span
                aria-hidden="true"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--site-card-border)] bg-[var(--site-card-hover)] text-[var(--site-card-fg)] transition-transform duration-200 group-hover:scale-105"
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
                className="pressable site-card site-mini-pass-mask group flex min-w-0 flex-col justify-between rounded-[20px] border border-[var(--site-ticket-border)] bg-[var(--site-ticket-bg)] text-[var(--site-ticket-fg)] sm:flex-row sm:items-stretch"
              >
                {passContent}
              </a>
            ) : (
              <div className="site-card site-mini-pass-mask flex min-w-0 flex-col justify-between rounded-[20px] border border-[var(--site-ticket-border)] bg-[var(--site-ticket-bg)] text-[var(--site-ticket-fg)] sm:flex-row sm:items-stretch">
                {passContent}
              </div>
            )
          ) : null}
        </div>
      </SiteReveal>
    </section>
  );
}
