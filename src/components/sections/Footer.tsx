import type { ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import { bn, telHref, whatsappHref } from "@/lib/format";
import { textFor, type TextKey } from "@/lib/site-text";
import type { PublicSettings } from "@/lib/types";
import { Wordmark } from "./Header";

const SOCIAL = ["facebook", "instagram", "tiktok", "youtube"] as const;
const SOCIAL_NAME: Record<(typeof SOCIAL)[number], TextKey> = {
  facebook: "a11yFacebook",
  instagram: "a11yInstagram",
  tiktok: "a11yTiktok",
  youtube: "a11yYoutube",
};

function Policy({ title, body }: { title: string; body: string }) {
  return (
    <details className="group border-b border-rule py-4">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between text-sm font-semibold text-ink [&::-webkit-details-marker]:hidden">
        {title}
        <Icon name="plus" size={16} className="text-mist transition-transform duration-300 group-open:rotate-45" />
      </summary>
      <p className="whitespace-pre-line pb-2 pt-1 text-sm leading-relaxed text-graphite">{body}</p>
    </details>
  );
}

/** Section 8b — contact, real policies, social links. */
export function Footer({ settings, year, enquiry }: { settings: PublicSettings; year: number; enquiry?: ReactNode }) {
  const { contact, policies, social } = settings;
  const t = textFor(settings.texts);
  const wa = contact.whatsapp ? whatsappHref(contact.whatsapp, t("footerWhatsappMessage", { brand: settings.brandName })) : null;
  const tel = contact.phone ? telHref(contact.phone) : null;
  const policyList = [
    [t("policyShipping"), policies.shipping],
    [t("policyReturns"), policies.returns],
    [t("policyWarranty"), policies.warranty],
    [t("policyPrivacy"), policies.privacy],
  ].filter(([, body]) => body) as [string, string][];
  const socials = SOCIAL.filter((s) => social[s]);

  return (
    <footer id="site-footer" lang="bn" className="border-t border-rule bg-porcelain">
      <div id="contact" className="mx-auto grid w-full max-w-[1240px] gap-12 px-4 py-14 sm:px-8 lg:grid-cols-12 lg:px-10 lg:py-20">
        <div className="lg:col-span-4">
          <Wordmark brandName={settings.brandName} logoUrl={settings.logoUrl} />
          <ul className="mt-8 space-y-3 text-sm">
            {tel ? (
              <li>
                <a href={tel} className="inline-flex min-h-11 items-center gap-3 text-ink hover:text-champagne-ink transition-colors">
                  <Icon name="phone" size={18} className="text-mist" /> {bn(contact.phone!)}
                </a>
              </li>
            ) : null}
            {wa ? (
              <li>
                <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-3 text-ink hover:text-champagne-ink transition-colors">
                  <Icon name="whatsapp" size={18} className="text-mist" /> {t("footerWhatsapp")} {bn(contact.whatsapp!)}
                </a>
              </li>
            ) : null}
            {contact.email ? (
              <li>
                <a href={`mailto:${contact.email}`} className="inline-flex min-h-11 items-center gap-3 text-ink hover:text-champagne-ink transition-colors">
                  <Icon name="mail" size={18} className="text-mist" /> {contact.email}
                </a>
              </li>
            ) : null}
            {contact.address ? <li className="text-graphite">{contact.address}</li> : null}
            {contact.hours ? <li className="text-mist">{contact.hours}</li> : null}
          </ul>
          {socials.length ? (
            <ul className="mt-6 flex gap-2" aria-label={t("a11ySocial")}>
              {socials.map((s) => (
                <li key={s}>
                  <a
                    href={social[s]}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="grid size-11 place-items-center rounded-full border border-rule text-graphite transition hover:border-ink hover:bg-ink hover:text-white"
                    aria-label={`${settings.brandName} — ${t(SOCIAL_NAME[s])}`}
                  >
                    <Icon name={s} size={18} />
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className="lg:col-span-4">
          {enquiry ? (
            <>
              {t("enquiryEyebrow") ? <p className="eyebrow">{t("enquiryEyebrow")}</p> : null}
              <p className="mt-3 text-xl font-bold text-ink">{t("enquiryTitle")}</p>
              <div className="mt-6">{enquiry}</div>
            </>
          ) : null}
        </div>

        <div className="lg:col-span-4">
          {policyList.length ? (
            <>
              {t("policiesEyebrow") ? <p className="eyebrow">{t("policiesEyebrow")}</p> : null}
              <div className="mt-3 border-t border-rule">
                {policyList.map(([title, body], i) => (
                  <Policy key={i} title={title} body={body} />
                ))}
              </div>
            </>
          ) : null}
        </div>
      </div>
      <div className="bg-night">
        <div className="mx-auto flex w-full max-w-[1240px] flex-col justify-between gap-2 px-4 py-5 text-xs text-white/60 sm:flex-row sm:px-8 lg:px-10">
          <p>{t("copyright", { year: bn(year), brand: settings.brandName })}</p>
          <p>{t("currencyNote", { symbol: settings.currency.symbol })}</p>
        </div>
      </div>
    </footer>
  );
}
