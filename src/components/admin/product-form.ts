import { fillKeys } from "./keys";

/** Shared (server + client) shape for the product editor form. */
export type Img = { url: string; alt: string; placeholder: boolean };
export type Variant = {
  key: string;
  name: string;
  sku: string;
  price: number | string;
  compareAtPrice: number | string;
  stock: number | string;
  /** Stock when the form was loaded; null for a new variant. */
  stockBase: number | null;
  swatch: string;
  images: Img[];
  active: boolean;
  lowStockThreshold: number | string;
};
export const SPEC_FIELDS = [
  ["brand", "Brand"],
  ["model", "Model"],
  ["sku", "Reference / SKU"],
  ["powerSource", "Power source"],
  ["caseShape", "Case shape"],
  ["dialSize", "Case diameter (e.g. 40 mm)"],
  ["caseThickness", "Case thickness"],
  ["caseMaterial", "Case material"],
  ["strapMaterial", "Strap / bracelet"],
  ["bandLength", "Band length"],
  ["bandWidth", "Band width"],
  ["clasp", "Clasp"],
  ["movement", "Movement"],
  ["display", "Display"],
  ["calendar", "Calendar"],
  ["luminous", "Luminous"],
  ["waterResistance", "Water resistance"],
  ["glass", "Crystal / glass"],
  ["origin", "Origin"],
  ["dialColor", "Dial colour"],
  ["color", "Colour"],
  ["warranty", "Warranty (only if confirmed)"],
] as const;

export type ProductForm = {
  title: string;
  slug: string;
  tagline: string;
  description: string;
  price: number | string;
  compareAtPrice: number | string;
  sku: string;
  images: Img[];
  videoUrl: string;
  modelUrl: string;
  specs: Record<string, string>;
  variantLabel: string;
  variants: Variant[];
  highlights: string[];
  status: "active" | "draft" | "archived";
  isDemo: boolean;
  seo: { title: string; description: string; ogImage: string };
};

/* eslint-disable @typescript-eslint/no-explicit-any */
export function toProductForm(p: any | null): ProductForm {
  const imgs = (list: any[] | undefined): Img[] =>
    (list ?? []).map((i) => ({ url: i.url ?? "", alt: i.alt ?? "", placeholder: Boolean(i.placeholder) }));
  return {
    title: p?.title ?? "",
    slug: p?.slug ?? "",
    tagline: p?.tagline ?? "",
    description: p?.description ?? "",
    price: p?.price ?? "",
    compareAtPrice: p?.compareAtPrice ?? "",
    sku: p?.sku ?? "",
    images: imgs(p?.images),
    videoUrl: p?.videoUrl ?? "",
    modelUrl: p?.modelUrl ?? "",
    specs: Object.fromEntries(SPEC_FIELDS.map(([k]) => [k, p?.specs?.[k] ?? ""])),
    variantLabel: p?.variantLabel ?? "Edition",
    variants: (p?.variants ?? []).map((v: any) => ({
      key: v.key ?? "",
      name: v.name ?? "",
      sku: v.sku ?? "",
      price: v.price ?? "",
      compareAtPrice: v.compareAtPrice ?? "",
      stock: v.stock ?? 0,
      stockBase: v.stock ?? 0,
      swatch: v.swatch ?? "",
      images: imgs(v.images),
      active: v.active !== false,
      lowStockThreshold: v.lowStockThreshold ?? 3,
    })),
    highlights: p?.highlights ?? [],
    status: p?.status ?? "draft",
    isDemo: Boolean(p?.isDemo),
    seo: { title: p?.seo?.title ?? "", description: p?.seo?.description ?? "", ogImage: p?.seo?.ogImage ?? "" },
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

export type BasePrice = Pick<ProductForm, "price" | "compareAtPrice">;

/** Customers pay the variant prices, so variants still on the old base price follow a new one. */
export function syncBasePrice(form: ProductForm, old: BasePrice): ProductForm {
  const same = (a: number | string, b: number | string) => String(a).trim() === String(b).trim();
  const price = String(form.price).trim() && !same(form.price, old.price);
  const compare = !same(form.compareAtPrice, old.compareAtPrice);
  if (!price && !compare) return form;
  return {
    ...form,
    variants: form.variants.map((v) => ({
      ...v,
      ...(price && same(v.price, old.price) ? { price: form.price } : {}),
      ...(compare && same(v.compareAtPrice, old.compareAtPrice) ? { compareAtPrice: form.compareAtPrice } : {}),
    })),
  };
}

/** The form as it is sent to the server. */
export function prepareProduct(form: ProductForm, old: BasePrice): ProductForm {
  const synced = syncBasePrice(form, old);
  return {
    ...synced,
    variants: fillKeys(synced.variants, "key", (v) => v.name, "variant"),
    highlights: synced.highlights.map((h) => h.trim()).filter(Boolean),
  };
}
