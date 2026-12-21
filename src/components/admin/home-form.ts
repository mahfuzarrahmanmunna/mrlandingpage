import { TEXT_DEFAULTS, toSiteTexts, type TextKey } from "@/lib/site-text";

/** Shared (server + client) shape for the home page editor form. */
export const ICONS = ["truck", "shield", "seal", "headset", "box", "return", "cash", "clock", "spark"] as const;
export type Icon = (typeof ICONS)[number];
export type HighlightRow = { icon: Icon; title: string; text: string };
export type TestimonialRow = { name: string; location: string; text: string; approved: boolean };

export type HomeForm = {
  announcement: string;
  hero: { eyebrow: string; headline: string; subheadline: string };
  trustHighlights: HighlightRow[];
  whyChoose: HighlightRow[];
  testimonials: TestimonialRow[];
  policies: { shipping: string; returns: string; warranty: string; privacy: string };
  /** Every line, defaults included; the server stores only the edited ones. */
  texts: Record<TextKey, string>;
};

/* eslint-disable @typescript-eslint/no-explicit-any */
export function toHomeForm(s: any | null): HomeForm {
  const hl = (list: any[] | undefined): HighlightRow[] =>
    (list ?? []).map((h) => ({ icon: ICONS.includes(h.icon) ? h.icon : "spark", title: h.title ?? "", text: h.text ?? "" }));
  return {
    announcement: s?.announcement ?? "",
    hero: { eyebrow: s?.hero?.eyebrow ?? "", headline: s?.hero?.headline ?? "", subheadline: s?.hero?.subheadline ?? "" },
    trustHighlights: hl(s?.trustHighlights),
    whyChoose: hl(s?.whyChoose),
    testimonials: (s?.testimonials ?? []).map((t: any) => ({
      name: t.name ?? "",
      location: t.location ?? "",
      text: t.text ?? "",
      approved: Boolean(t.approved),
    })),
    policies: {
      shipping: s?.policies?.shipping ?? "",
      returns: s?.policies?.returns ?? "",
      warranty: s?.policies?.warranty ?? "",
      privacy: s?.policies?.privacy ?? "",
    },
    texts: { ...TEXT_DEFAULTS, ...toSiteTexts(s?.texts) },
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */
