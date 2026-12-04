import type { SiteTemplateProps } from "@/lib/tenant/templates/types";
import { MixCover } from "@/lib/tenant/templates/mix-cover";
import { SiteReveal } from "@/lib/tenant/templates/reveal";

const PLATFORM_LABEL = {
  youtube: "YouTube",
  soundcloud: "SoundCloud",
} as const;

type MixItem = NonNullable<SiteTemplateProps["site"]["profile"]["mixes"]>[number];

function MixVideoCard({
  mix,
  index,
  fallbackCover,
}: {
  mix: MixItem;
  index: number;
  fallbackCover: string;
}) {
  return (
    <a
      href={mix.url}
      target="_blank"
      rel="noreferrer"
      className="pressable site-card group flex h-full flex-col overflow-hidden rounded-[20px] border border-[var(--site-card-border)] bg-[var(--site-card-bg)] text-[var(--site-card-fg)]"
    >
      <div className="relative aspect-video w-full overflow-hidden bg-black/15">
        <MixCover mix={mix} fallbackSrc={fallbackCover} />
        <span
          aria-hidden="true"
          className="absolute bottom-3 right-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/80 text-white ring-1 ring-white/20 transition-transform duration-200 group-hover:scale-105"
        >
          <svg className="ml-0.5 h-3.5 w-3.5 fill-current" viewBox="0 0 24 24">
            <polygon points="6 4 20 12 6 20 6 4" />
          </svg>
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-3 p-4 sm:p-5">
        <h3 className="line-clamp-2 text-base font-semibold leading-snug tracking-tight text-[var(--site-card-fg)] sm:text-lg">
          {mix.title}
        </h3>

        <div className="flex items-center justify-between gap-3 border-t border-dashed border-[var(--site-card-border)] pt-3">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] text-[var(--site-card-muted)] tabular-nums">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="rounded-full border border-[var(--site-card-border)] bg-[var(--site-card-hover)] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[var(--site-card-muted)]">
              {PLATFORM_LABEL[mix.platform]}
            </span>
          </div>
          <span className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider text-[var(--site-card-fg)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
            <span>Escuchar</span>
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

  return (
    <section
      id="sets"
      data-section="sets"
      className="relative w-full py-16 sm:py-24 px-5 sm:px-8 md:px-12 max-w-6xl mx-auto"
    >
      <SiteReveal>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="font-display text-[clamp(2.15rem,4.5vw,3.5rem)] tracking-tight text-[var(--site-fg)] uppercase leading-[0.98]">
              Música & Videos
            </h2>
          </div>
          <span className="text-xs font-mono text-[var(--site-muted)] uppercase tracking-wider tabular-nums">
            {mixes.length} {mixes.length === 1 ? "lanzamiento" : "lanzamientos"}
          </span>
        </div>
      </SiteReveal>

      {!hasMixes ? (
        <SiteReveal delay={0.08}>
          <div className="p-8 rounded-2xl border border-dashed border-[var(--site-card-border)] text-center text-sm font-mono text-[var(--site-muted)] uppercase tracking-widest">
            Cuando el artista publique música o videos, el enlace directo aparece acá.
          </div>
        </SiteReveal>
      ) : site.profile.mixStyle === "row" ? (
        <ul className="no-scrollbar -mx-5 m-0 flex list-none snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain px-5 pb-2 touch-pan-y-guard sm:mx-0 sm:px-0">
          {mixes.map((mix, index) => (
            <li
              key={`${mix.url}-${index}`}
              className="w-[84vw] max-w-[380px] shrink-0 snap-start"
            >
              <SiteReveal delay={index * 0.04} yOffset={16}>
                <MixVideoCard
                  mix={mix}
                  index={index}
                  fallbackCover={fallbackCover}
                />
              </SiteReveal>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="m-0 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 sm:gap-5">
          {mixes.map((mix, index) => (
            <li key={`${mix.url}-${index}`}>
              <SiteReveal delay={index * 0.03} yOffset={16}>
                <MixVideoCard
                  mix={mix}
                  index={index}
                  fallbackCover={fallbackCover}
                />
              </SiteReveal>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
