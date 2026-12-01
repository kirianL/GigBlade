import { phoneWhatsappUrl } from "@/domain/waitlist";
import type { SiteTemplateProps } from "@/lib/tenant/templates/types";
import { SiteReveal } from "@/lib/tenant/templates/reveal";

function formatEventDate(date: string) {
  return new Intl.DateTimeFormat("es-CR", {
    day: "2-digit",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

export function ArtistSignal({ site }: SiteTemplateProps) {
  const profile = site.profile;
  const nextEvent = profile.events?.[0];
  const featuredMix = profile.mixes?.[0];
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
              className="pressable site-card group flex min-h-20 items-center justify-between gap-4 rounded-2xl border border-[var(--site-card-border)] bg-[var(--site-surface)] px-5 py-4 text-[var(--site-fg)]"
            >
              <div className="min-w-0">
                <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--site-muted)]">
                  Set destacado
                </span>
                <strong className="mt-1 block truncate text-base font-medium tracking-tight">
                  {featuredMix.title}
                </strong>
                <span className="mt-0.5 block font-mono text-[11px] uppercase tracking-wider text-[var(--site-muted)]">
                  {featuredMix.platform}
                </span>
              </div>
              <span
                aria-hidden="true"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--site-card-border)] bg-[var(--site-bg)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M7 17L17 7M9 7h8v8" />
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
                className="pressable site-card group flex min-h-20 items-center justify-between gap-4 rounded-2xl border border-[var(--site-card-border)] bg-[var(--site-surface)] px-5 py-4 text-[var(--site-fg)]"
              >
                <div className="min-w-0">
                  <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--site-muted)] tabular-nums">
                    Próxima fecha / {formatEventDate(nextEvent.date)}
                  </span>
                  <strong className="mt-1 block truncate text-base font-medium tracking-tight">
                    {nextEvent.venue}
                  </strong>
                  <span className="mt-0.5 block truncate text-xs text-[var(--site-muted)]">
                    {nextEvent.location}
                  </span>
                </div>
                <span className="inline-flex h-9 shrink-0 items-center rounded-full border border-[var(--site-card-border)] bg-[var(--site-bg)] px-3.5 font-mono text-[10px] uppercase tracking-wider">
                  {nextEvent.ticketUrl ? "Entradas ↗" : "Consultar"}
                </span>
              </a>
            ) : (
              <div className="flex min-h-20 items-center justify-between gap-4 rounded-2xl border border-[var(--site-card-border)] bg-[var(--site-surface)] px-5 py-4 text-[var(--site-fg)]">
                <div className="min-w-0">
                  <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--site-muted)] tabular-nums">
                    Próxima fecha / {formatEventDate(nextEvent.date)}
                  </span>
                  <strong className="mt-1 block truncate text-base font-medium tracking-tight">
                    {nextEvent.venue}
                  </strong>
                  <span className="mt-0.5 block truncate text-xs text-[var(--site-muted)]">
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
