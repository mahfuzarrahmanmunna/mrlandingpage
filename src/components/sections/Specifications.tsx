import Image from "next/image";
import { Icon } from "@/components/ui/Icon";
import { RichText } from "@/components/ui/RichText";
import { bn } from "@/lib/format";
import { labelledSpecs } from "@/lib/spec-labels";
import type { TextFn } from "@/lib/site-text";
import type { IconName, ProductSpecs, PublicProduct } from "@/lib/types";

type Feature = { icon: IconName; title: string; text: string };

/** First number in a spec value, in Bangla digits ("41.5 mm" or "৪১.৫ মিমি" → "৪১.৫"). */
function size(value: string | undefined) {
  const ascii = value?.replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6));
  const n = ascii?.match(/\d+(\.\d+)?/)?.[0];
  return n ? bn(n) : undefined;
}

const has = (value: string | undefined, re: RegExp) => Boolean(value && re.test(value));

/** Plain-Bangla feature cards, built from the product specs (works with English or Bangla spec values). */
function features(s: ProductSpecs, t: TextFn): Feature[] {
  const dial = size(s.dialSize);
  const thin = size(s.caseThickness);
  const list: (Feature | false | "" | undefined)[] = [
    s.movement && {
      icon: "clock",
      title: has(s.movement, /quartz|কোয়ার্টজ/i) ? t("movementTitleQuartz") : t("movementTitle"),
      text: t("movementText"),
    },
    s.dialSize && {
      icon: "seal",
      title: dial ? t("dialTitleSize", { size: dial }) : t("dialTitle"),
      text: thin ? t("dialTextThin", { thickness: thin }) : t("dialText"),
    },
    s.strapMaterial && {
      icon: "spark",
      title: has(s.strapMaterial, /steel|স্টিল/i)
        ? t("strapTitleSteel")
        : has(s.strapMaterial, /leather|চামড়া/i)
          ? t("strapTitleLeather")
          : t("strapTitle"),
      text: t("strapText"),
    },
    s.calendar && { icon: "clock", title: t("calendarTitle"), text: t("calendarText") },
    s.luminous && !has(s.luminous, /^(no|না)/i) && {
      icon: "spark",
      title: t("luminousTitle"),
      text: t("luminousText"),
    },
    s.glass && {
      icon: "shield",
      title: has(s.glass, /sapphire|স্যাফায়ার/i) ? t("glassTitleSapphire") : t("glassTitle"),
      text: t("glassText"),
    },
    s.waterResistance && {
      icon: "shield",
      title: t("waterTitle"),
      text: t("waterText"),
    },
  ];
  return (list.filter(Boolean) as Feature[]).filter((f) => f.title);
}

/** The description's paragraphs, with an optional "where it fits" list taken out. */
function intro(description: string) {
  const paragraphs = description.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const perfect = paragraphs.find((p) => /^(perfect for|যেখানে মানানসই)/i.test(p));
  const uses = perfect
    ?.split("\n")
    .slice(1)
    .map((l) => l.replace(/^[•\-\s]+/, "").trim())
    .filter(Boolean);
  return { text: paragraphs.filter((p) => p !== perfect).join("\n\n"), uses: uses ?? [] };
}

/** Key features, the description and the full specification list. */
export function Specifications({ product, t }: { product: PublicProduct; t: TextFn }) {
  const items = features(product.specs, t);
  const specs = t("specsTitle") ? labelledSpecs(product.specs) : [];
  const { text, uses } = intro(product.description || "");
  if (!items.length && !text && !specs.length) return null;
  const detailImage = product.images[2] ?? product.images[1] ?? product.images[0];

  return (
    <section id="details" aria-labelledby="details-title" className="night-glow on-dark relative isolate overflow-clip text-white">
      <div className="mx-auto w-full max-w-[1240px] px-4 py-16 sm:px-6 md:px-8 lg:px-10 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            {t("detailsEyebrow") ? (
              <p className="eyebrow" data-reveal>
                {t("detailsEyebrow")}
              </p>
            ) : null}
            <h2 id="details-title" className="h-section mt-4 text-white" data-reveal>
              <RichText text={t("detailsTitle")} />
            </h2>
            {text ? (
              <p className="mt-6 max-w-md whitespace-pre-line leading-relaxed text-white/70" data-reveal>
                {text}
              </p>
            ) : null}
            {uses.length ? (
              <div className="mt-7" data-reveal>
                <p className="text-[0.95rem] font-semibold text-white">{t("detailsUses")}</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {uses.map((u) => (
                    <li key={u} className="rounded-full border border-white/15 px-3.5 py-1.5 text-sm text-white/80">
                      {u}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {detailImage ? (
              <div className="relative mt-10 hidden aspect-[4/5] max-w-sm overflow-clip rounded-[var(--radius-md)] ring-1 ring-white/10 lg:block">
                <div className="absolute -inset-y-[8%] inset-x-0" data-parallax>
                  <Image
                    src={detailImage.url}
                    alt={detailImage.alt}
                    fill
                    sizes="384px"
                    loading="lazy"
                    unoptimized={detailImage.url.endsWith(".svg")}
                    className="object-cover"
                  />
                </div>
              </div>
            ) : null}
          </div>

          {items.length ? (
            <ul className="grid gap-px self-start overflow-hidden rounded-[var(--radius-md)] border border-white/10 bg-white/10 sm:grid-cols-2 lg:col-span-7">
              {items.map((f, i) => (
                <li
                  key={i}
                  data-reveal
                  data-reveal-delay={Math.min(i * 0.05, 0.3)}
                  className={`flex gap-4 bg-night p-5 transition-colors hover:bg-night-soft sm:flex-col sm:gap-4 sm:p-7 ${
                    items.length % 2 === 1 && i === items.length - 1 ? "sm:col-span-2 sm:flex-row sm:items-center sm:gap-5" : ""
                  }`}
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-full border border-champagne-light/40 text-champagne-light">
                    <Icon name={f.icon} size={19} />
                  </span>
                  <div>
                    <h3 className="text-lg font-semibold leading-tight text-white">{f.title}</h3>
                    {f.text ? <p className="mt-1.5 text-[0.95rem] leading-relaxed text-white/65">{f.text}</p> : null}
                  </div>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        {specs.length ? (
          <div className="mt-12 lg:mt-16">
            <h3 className="text-xl font-bold text-white">{t("specsTitle")}</h3>
            <dl className="mt-5 grid gap-x-12 border-t border-white/10 sm:grid-cols-2">
              {specs.map((s) => (
                <div key={s.key} className="flex justify-between gap-6 border-b border-white/10 py-3 text-[0.95rem]">
                  <dt className="shrink-0 text-white/65">{s.label}</dt>
                  <dd className="text-right font-semibold text-white">{s.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        ) : null}
      </div>
    </section>
  );
}
