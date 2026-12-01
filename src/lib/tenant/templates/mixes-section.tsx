import type { SiteTemplateProps } from "@/lib/tenant/templates/types";
import { MixCover } from "@/lib/tenant/templates/mix-cover";
import { SiteReveal } from "@/lib/tenant/templates/reveal";

const PLATFORM_LABEL = {
  youtube: "YouTube",
  soundcloud: "SoundCloud",
} as const;

type MixItem = NonNullable<SiteTemplateProps["site"]["profile"]["mixes"]>[number];

function MixTile({
  mix,
  fallbackCover,
}: {
  mix: MixItem;
  fallbackCover: string;
}) {
  return (
    <a
      href={mix.url}
      target="_blank"
      rel="noreferrer"
      className="pressable site-card group relative block aspect-square overflow-hidden rounded-2xl border border-[var(--site-card-border)] bg-[var(--site-surface)]"
    >
      <MixCover mix={mix} fallbackSrc={fallbackCover} />
      <div
        className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent"
        aria-hidden="true"
      />
      <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4">
        <p className="truncate text-sm font-medium text-white sm:text-base">{mix.title}</p>
        <p className="mt-1 text-[10px] font-mono uppercase tracking-widest text-white/70">
          {PLATFORM_LABEL[mix.platform]}
        </p>
      </div>
    </a>
  );
}

function FeaturedMixCard({
  mix,
  fallbackCover,
}: {
  mix: MixItem;
  fallbackCover: string;
}) {
  return (
    <a
      href={mix.url}
      target="_blank"
      rel="noreferrer"
      className="pressable site-card group grid overflow-hidden rounded-[20px] border border-[var(--site-card-border)] bg-[var(--site-surface)] sm:grid-cols-12"
    >
      <div className="relative aspect-[16/10] overflow-hidden sm:col-span-5 sm:aspect-auto sm:min-h-[210px]">
        <MixCover mix={mix} fallbackSrc={fallbackCover} />
      </div>
      <div className="flex flex-col justify-between gap-5 p-5 sm:col-span-7 sm:p-7">
        <div>
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--site-muted)]">
              01 / Set destacado
            </span>
            <span className="rounded-full border border-[var(--site-card-border)] bg-[var(--site-card-bg)] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[var(--site-fg)]">
              {PLATFORM_LABEL[mix.platform]}
            </span>
          </div>
          <h3 className="mt-3 text-xl font-semibold tracking-tight text-[var(--site-fg)] sm:text-2xl text-balance">
            {mix.title}
          </h3>
        </div>
        <div className="flex items-center justify-between border-t border-dashed border-[var(--site-card-border)] pt-4">
          <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--site-muted)]">
            Escuchar sesión
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[var(--site-fg)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
            <span>Abrir</span>
            <span aria-hidden="true">↗</span>
          </span>
        </div>
      </div>
    </a>
  );
}

export function MixesSection({ site }: SiteTemplateProps) {
  const mixes = site.profile.mixes ?? [];
  const hasMixes = mixes.length > 0;
  const fallbackCover =
    site.profile.heroPhoto ||
    site.profile.photos?.[0] ||
    "/images/dj/dj-hero.jpg";

  const [featuredMix, ...restMixes] = mixes;

  return (
    <section
      id="sets"
      data-section="sets"
      className="relative w-full py-16 sm:py-24 px-5 sm:px-8 md:px-12 max-w-6xl mx-auto"
    >
      <SiteReveal>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--site-muted)]">
              Sesiones
            </p>
            <h2 className="font-display text-[clamp(2.15rem,4.5vw,3.5rem)] tracking-tight text-[var(--site-fg)] uppercase leading-[0.98]">
              Sets
            </h2>
          </div>
          <span className="text-xs font-mono text-[var(--site-muted)] uppercase tracking-wider tabular-nums">
            {mixes.length} {mixes.length === 1 ? "sesión" : "sesiones"}
          </span>
        </div>
      </SiteReveal>

      {!hasMixes ? (
        <SiteReveal delay={0.08}>
          <div className="p-8 rounded-2xl border border-dashed border-[var(--site-card-border)] text-center text-sm font-mono text-[var(--site-muted)] uppercase tracking-widest">
            Cuando el DJ publique un mix, el link directo aparece acá.
          </div>
        </SiteReveal>
      ) : site.profile.mixStyle === "list" ? (
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
          {mixes.map((mix, index) => (
            <li key={`${mix.url}-${index}`}>
              <SiteReveal delay={index * 0.04} yOffset={16}>
                <a
                  href={mix.url}
                  target="_blank"
                  rel="noreferrer"
                  className="pressable site-card group flex min-h-16 items-center justify-between gap-3 rounded-2xl border border-[var(--site-card-border)] bg-[var(--site-surface)] p-2.5 pr-4"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl ring-1 ring-black/10">
                      <MixCover mix={mix} fallbackSrc={fallbackCover} />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-base font-medium text-[var(--site-fg)]">
                        {mix.title}
                      </span>
                      <span className="mt-1 block text-[10px] font-mono uppercase tracking-widest text-[var(--site-muted)]">
                        {PLATFORM_LABEL[mix.platform]}
                      </span>
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="font-mono text-xs text-[var(--site-muted)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--site-fg)]"
                  >
                    ↗
                  </span>
                </a>
              </SiteReveal>
            </li>
          ))}
        </ul>
      ) : site.profile.mixStyle === "row" ? (
        <ul className="no-scrollbar -mx-5 m-0 flex list-none snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:px-0">
          {mixes.map((mix, index) => (
            <li key={`${mix.url}-${index}`} className="w-[78%] shrink-0 snap-start sm:w-64">
              <SiteReveal delay={index * 0.04} yOffset={16}>
                <MixTile mix={mix} fallbackCover={fallbackCover} />
              </SiteReveal>
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col gap-4">
          {featuredMix ? (
            <SiteReveal delay={0.04} yOffset={16}>
              <FeaturedMixCard mix={featuredMix} fallbackCover={fallbackCover} />
            </SiteReveal>
          ) : null}

          {restMixes.length > 0 ? (
            <SiteReveal delay={0.08} yOffset={16}>
              <ul className="m-0 list-none divide-y divide-[var(--site-card-border)]/70 overflow-hidden rounded-[20px] border border-[var(--site-card-border)] bg-[var(--site-surface)] p-0">
                {restMixes.map((mix, index) => (
                  <li key={`${mix.url}-${index}`}>
                    <a
                      href={mix.url}
                      target="_blank"
                      rel="noreferrer"
                      className="pressable group flex items-center justify-between gap-4 px-4 py-3.5 transition-colors hover:bg-[var(--site-card-bg)] sm:px-5"
                    >
                      <span className="flex min-w-0 items-center gap-3.5 sm:gap-4">
                        <span className="w-6 shrink-0 font-mono text-xs text-[var(--site-muted)] tabular-nums">
                          {String(index + 2).padStart(2, "0")}
                        </span>
                        <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg ring-1 ring-black/10">
                          <MixCover mix={mix} fallbackSrc={fallbackCover} />
                        </span>
                        <span className="min-w-0 truncate text-sm font-medium text-[var(--site-fg)] sm:text-base">
                          {mix.title}
                        </span>
                      </span>

                      <span className="flex shrink-0 items-center gap-3">
                        <span className="hidden rounded-full border border-[var(--site-card-border)] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[var(--site-muted)] sm:inline-flex">
                          {PLATFORM_LABEL[mix.platform]}
                        </span>
                        <span
                          aria-hidden="true"
                          className="font-mono text-xs text-[var(--site-muted)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--site-fg)]"
                        >
                          ↗
                        </span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </SiteReveal>
          ) : null}
        </div>
      )}
    </section>
  );
}
