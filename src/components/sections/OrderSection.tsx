import { Icon } from "@/components/ui/Icon";
import { RichText } from "@/components/ui/RichText";
import { OrderForm } from "@/components/storefront/OrderForm";
import type { TextFn } from "@/lib/site-text";

/** Section 6 — order form + live summary, and the same-page success state. */
export function OrderSection({ t }: { t: TextFn }) {
  const points = [t("orderPoint1"), t("orderPoint2"), t("orderPoint3")].filter(Boolean);
  return (
    <section id="order" aria-labelledby="order-title" className="relative scroll-mt-[var(--header-h)] border-t border-rule bg-linen">
      <div className="mx-auto w-full max-w-[1200px] px-4 py-16 sm:px-8 lg:px-10 lg:py-24">
        <div className="mx-auto mb-8 max-w-2xl 4xl text-center lg:mb-12">
          {t("orderEyebrow") ? <p className="eyebrow md:text-4xl text-2xl">{t("orderEyebrow")}</p> : null}
          {/* <h2 id="order-title" className="h-section mt-4 text-ink">
            <RichText text={t("orderTitle")} />
          </h2> */}
          {/* {t("orderIntro") ? <p className="mt-3 text-[1.05rem] leading-relaxed text-graphite">{t("orderIntro")}</p> : null} */}
          {/* <ul className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-graphite">
            {points.map((point, i) => (
              <li key={i} className="inline-flex items-center gap-2">
                <Icon name="check" size={15} strokeWidth={2.5} className="text-champagne-ink" />
                {point}
              </li>
            ))}
          </ul> */}
        </div>
        <OrderForm />
      </div>
    </section>
  );
}
