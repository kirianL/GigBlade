"use client";

import type { SiteEvent } from "@/domain/site-profile";
import type { SiteTemplateProps } from "@/lib/tenant/templates/types";
import { SiteReveal } from "@/lib/tenant/templates/reveal";

function QrPassMark({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="7" height="7" rx="1.2" />
      <rect x="14" y="3" width="7" height="7" rx="1.2" />
      <rect x="3" y="14" width="7" height="7" rx="1.2" />
      <path d="M14 14h3v3h-3zM20 14v3M14 20h3M20 20h1" />
    </svg>
  );
}

function TicketCard({
  event,
  hasContact,
}: {
  event: SiteEvent;
  hasContact: boolean;
}) {
  const parsedDate = new Date(`${event.date}T00:00:00Z`);
  const dayMonth = new Intl.DateTimeFormat("es-CR", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(parsedDate);
  const yearLabel = new Intl.DateTimeFormat("es-CR", {
    year: "numeric",
    timeZone: "UTC",
  }).format(parsedDate);

  return (
    <div className="site-ticket-stack relative pb-4">
      {/* Stacked pass layers behind the primary ticket (matching ticket stack depth) */}
      <div
        aria-hidden="true"
        className="site-ticket-bottom-notch-mask pointer-events-none absolute inset-x-4 bottom-0 top-4 rounded-[20px] border border-[var(--site-ticket-border)] bg-[var(--site-ticket-bg)] opacity-45 shadow-sm"
      />
      <div
        aria-hidden="true"
        className="site-ticket-bottom-notch-mask pointer-events-none absolute inset-x-2 bottom-2 top-2 rounded-[20px] border border-[var(--site-ticket-border)] bg-[var(--site-ticket-bg)] opacity-75 shadow-sm"
      />

      {/* Primary Notched Ticket Card */}
      <article className="site-ticket-card site-ticket-notch-mask relative z-10 flex h-full flex-col rounded-[20px] border border-[var(--site-ticket-border)] p-5 sm:p-6">
        {/* Top Row: Date/Year on left + Pass/QR mark on right */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <time
              dateTime={event.date}
              className="block text-sm font-semibold tracking-tight tabular-nums capitalize"
            >
              {dayMonth}
            </time>
            <span
              className="mt-0.5 block text-xs tabular-nums"
              style={{ color: "var(--site-ticket-muted)" }}
            >
              {yearLabel}
            </span>
          </div>

          <div
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-mono uppercase tracking-wider"
            style={{ color: "var(--site-ticket-muted)" }}
          >
            <span>Pass</span>
            <QrPassMark className="h-4 w-4" />
          </div>
        </div>

        {/* Title & Venue Location */}
        <div className="mt-5">
          <h3 className="text-xl font-semibold leading-snug tracking-tight text-balance sm:text-[22px]">
            {event.venue}
          </h3>
          <p
            className="mt-1 text-sm leading-relaxed text-pretty"
            style={{ color: "var(--site-ticket-muted)" }}
          >
            {event.location}
          </p>
        </div>

        {/* Optional Event Photo */}
        {event.photo ? (
          <div className="mt-4 overflow-hidden rounded-xl bg-black/5 ring-1 ring-black/10">
            <img
              src={event.photo}
              alt={`Foto de ${event.venue}`}
              loading="lazy"
              decoding="async"
              className="aspect-[16/10] w-full object-cover object-center"
            />
          </div>
        ) : null}

        {/* Perforated Stub Divider & Action */}
        <div className="mt-auto pt-5">
          <div
            aria-hidden="true"
            className="mb-4 border-t border-dashed"
            style={{ borderColor: "var(--site-ticket-border)" }}
          />
          <div className="flex items-center justify-between gap-3">
            <span
              className="font-mono text-[11px] uppercase tracking-widest"
              style={{ color: "var(--site-ticket-muted)" }}
            >
              {event.ticketUrl ? "Entrada oficial" : "Booking directo"}
            </span>

            {event.ticketUrl ? (
              <a
                href={event.ticketUrl}
                target="_blank"
                rel="noreferrer"
                className="pressable site-chip inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[var(--site-ticket-fg)] px-4 text-xs font-medium tracking-tight text-[var(--site-ticket-bg)]"
              >
                <span>Entradas</span>
                <span aria-hidden="true">↗</span>
              </a>
            ) : hasContact ? (
              <a
                href="#contacto"
                className="pressable site-chip inline-flex min-h-10 items-center rounded-full border border-[var(--site-ticket-border)] px-4 text-xs font-medium tracking-tight"
              >
                Consultar
              </a>
            ) : null}
          </div>
        </div>
      </article>
    </div>
  );
}

export function BioSection({ site }: SiteTemplateProps) {
  const profile = site.profile;
  const hasContact = Boolean(profile.email || profile.phone || profile.links.instagram);
  const eventsCount = profile.events?.length ?? 0;

  return (
    <section
      id="bio"
      data-section="bio"
      className="relative w-full py-16 sm:py-24 px-5 sm:px-8 md:px-12 max-w-6xl mx-auto"
    >
      <SiteReveal>
        <h2 className="font-display text-[clamp(2.15rem,4.5vw,3.5rem)] tracking-tight text-[var(--site-fg)] uppercase leading-[0.98] text-balance">
          La narrativa sonora
        </h2>
      </SiteReveal>

      <div
        className={
          profile.bioStyle === "columns"
            ? "mt-8 grid grid-cols-1 items-start gap-8 md:grid-cols-2"
            : "mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10"
        }
      >
        <div className={profile.bioStyle === "columns" ? undefined : "lg:col-span-7"}>
          <SiteReveal delay={0.06} yOffset={20}>
            {profile.bio ? (
              <p
                className={
                  profile.bioStyle === "columns"
                    ? "text-base font-normal leading-relaxed text-[var(--site-fg)]/90 sm:text-lg text-pretty"
                    : "text-lg font-normal leading-[1.65] text-[var(--site-fg)] sm:text-xl md:text-[22px] text-pretty"
                }
              >
                {profile.bio}
              </p>
            ) : null}
          </SiteReveal>

          {profile.tagline ? (
            <SiteReveal delay={0.12} yOffset={16}>
              <p className="mt-6 border-l-2 border-[var(--site-fg)]/35 pl-4 text-sm sm:text-base font-medium text-[var(--site-fg)]/85 leading-relaxed max-w-xl text-pretty">
                {profile.tagline}
              </p>
            </SiteReveal>
          ) : null}
        </div>

        {profile.city || hasContact ? (
          <div className={profile.bioStyle === "columns" ? undefined : "lg:col-span-5"}>
            <SiteReveal delay={0.1} yOffset={20}>
              <div className="site-card rounded-[22px] border border-[var(--site-card-border)] bg-[var(--site-card-bg)] p-5 sm:p-6 text-[var(--site-card-fg)]">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-semibold tracking-tight text-base text-[var(--site-card-fg)]">
                    {profile.displayName}
                  </span>
                  <span className="rounded-full border border-[var(--site-card-border)] bg-[var(--site-card-hover)] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[var(--site-card-muted)]">
                    Press Kit
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  {profile.city ? (
                    <div className="rounded-xl bg-[var(--site-card-hover)] p-3.5">
                      <span className="block font-mono text-[10px] uppercase tracking-wider text-[var(--site-card-muted)]">
                        Base
                      </span>
                      <strong className="mt-1 block truncate text-sm font-semibold text-[var(--site-card-fg)]">
                        {profile.city}
                      </strong>
                    </div>
                  ) : null}

                  <div className="rounded-xl bg-[var(--site-card-hover)] p-3.5">
                    <span className="block font-mono text-[10px] uppercase tracking-wider text-[var(--site-card-muted)]">
                      Agenda
                    </span>
                    <strong className="mt-1 block truncate text-sm font-semibold text-[var(--site-card-fg)] tabular-nums">
                      {eventsCount > 0
                        ? `${eventsCount} ${eventsCount === 1 ? "fecha activa" : "fechas activas"}`
                        : "Fechas abiertas"}
                    </strong>
                  </div>
                </div>

                <div className="mt-2.5 rounded-xl bg-[var(--site-card-hover)] px-3.5 py-3 flex items-center justify-between gap-3">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--site-card-muted)]">
                    Formato
                  </span>
                  <span className="text-xs sm:text-sm font-medium text-[var(--site-card-fg)]">
                    Club / Festival / Privado
                  </span>
                </div>

                {hasContact ? (
                  <a
                    href="#contacto"
                    className="pressable mt-4 inline-flex w-full min-h-11 items-center justify-between rounded-xl bg-[var(--site-card-fg)] px-4 text-xs font-medium text-[var(--site-card-bg)] transition-opacity hover:opacity-90"
                  >
                    <span>Solicitar rider y disponibilidad</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                ) : null}
              </div>
            </SiteReveal>
          </div>
        ) : null}
      </div>
    </section>
  );
}

export function AgendaSection({ site }: SiteTemplateProps) {
  const events = site.profile.events ?? [];
  const hasContact = Boolean(site.profile.email || site.profile.phone || site.profile.links.instagram);

  const formatDate = (date: string) =>
    new Intl.DateTimeFormat("es-CR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(`${date}T00:00:00Z`));

  return (
    <section
      id="agenda"
      data-section="agenda"
      className="relative w-full py-16 sm:py-24 px-5 sm:px-8 md:px-12 max-w-6xl mx-auto"
    >
      <SiteReveal>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <h2 className="font-display text-[clamp(2.15rem,4.5vw,3.5rem)] tracking-tight text-[var(--site-fg)] uppercase leading-[0.98] text-balance">
              Próximas Fechas
            </h2>
          </div>
          <span className="text-xs font-mono text-[var(--site-muted)] uppercase tracking-wider tabular-nums">
            {events.length} {events.length === 1 ? "fecha" : "fechas"}
          </span>
        </div>
      </SiteReveal>

      {site.profile.agendaStyle === "cards" ? (
        <ul className="m-0 grid list-none grid-cols-1 gap-8 p-0 sm:grid-cols-2">
          {events.map((event, index) => (
            <li key={`${event.date}-${event.venue}`}>
              <SiteReveal delay={Math.min(index * 0.05, 0.2)}>
                <TicketCard event={event} hasContact={hasContact} />
              </SiteReveal>
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col gap-4">
          {events.map((event, index) => (
            <SiteReveal key={`${event.date}-${event.venue}`} delay={Math.min(index * 0.05, 0.2)}>
              <article className="site-ticket-card site-ticket-notch-mask relative flex flex-col sm:flex-row sm:items-center justify-between gap-5 rounded-[18px] border border-[var(--site-ticket-border)] px-5 py-5 sm:px-7">
                <div className="flex min-w-0 flex-1 flex-col gap-4 sm:flex-row sm:items-center">
                  {event.photo ? (
                    <img
                      src={event.photo}
                      alt={`Foto de ${event.venue}`}
                      loading="lazy"
                      decoding="async"
                      className="aspect-video w-full rounded-xl object-cover ring-1 ring-black/10 sm:aspect-square sm:h-16 sm:w-16 sm:shrink-0"
                    />
                  ) : null}
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-7 min-w-0">
                    <time
                      dateTime={event.date}
                      className="shrink-0 font-mono text-xs sm:text-sm font-semibold uppercase tracking-wider tabular-nums"
                      style={{ color: "var(--site-ticket-muted)" }}
                    >
                      {formatDate(event.date)}
                    </time>
                    <div className="min-w-0">
                      <h3 className="text-lg sm:text-xl font-semibold tracking-tight truncate">
                        {event.venue}
                      </h3>
                      <p
                        className="text-xs sm:text-sm truncate"
                        style={{ color: "var(--site-ticket-muted)" }}
                      >
                        {event.location}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-3 sm:pt-0 border-t sm:border-t-0 border-dashed" style={{ borderColor: "var(--site-ticket-border)" }}>
                  <QrPassMark className="h-4 w-4 opacity-50 hidden sm:block" />
                  {event.ticketUrl ? (
                    <a
                      href={event.ticketUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="pressable site-chip inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[var(--site-ticket-fg)] px-4 text-xs font-medium tracking-tight text-[var(--site-ticket-bg)]"
                    >
                      <span>Entradas</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  ) : hasContact ? (
                    <a
                      href="#contacto"
                      className="pressable site-chip inline-flex min-h-10 items-center rounded-full border border-[var(--site-ticket-border)] px-4 text-xs font-medium tracking-tight"
                    >
                      Consultar
                    </a>
                  ) : null}
                </div>
              </article>
            </SiteReveal>
          ))}
        </div>
      )}
    </section>
  );
}
