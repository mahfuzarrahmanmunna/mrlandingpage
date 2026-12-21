import { MESSENGER_URL } from "@/lib/contact";

/** Shared (server + client) shape for the settings editor form. */
export type ZoneRow = { id: string; label: string; fee: number | string; description: string; active: boolean };

export type SettingsForm = {
  brandName: string;
  logoUrl: string;
  currency: { code: string; symbol: string };
  contact: { phone: string; whatsapp: string; email: string; address: string; hours: string; messenger: string };
  social: { facebook: string; instagram: string; tiktok: string; youtube: string };
  shippingZones: ZoneRow[];
  codEnabled: boolean;
  onlinePaymentEnabled: false;
  show3DPreview: boolean;
  whatsappMessage: string;
  maxQuantityPerOrder: number | string;
};

/* eslint-disable @typescript-eslint/no-explicit-any */
export function toSettingsForm(s: any | null): SettingsForm {
  return {
    brandName: s?.brandName ?? "MR Imperial",
    logoUrl: s?.logoUrl ?? "",
    currency: { code: s?.currency?.code ?? "BDT", symbol: s?.currency?.symbol ?? "৳" },
    contact: {
      phone: s?.contact?.phone ?? "",
      whatsapp: s?.contact?.whatsapp ?? "",
      email: s?.contact?.email ?? "",
      address: s?.contact?.address ?? "",
      hours: s?.contact?.hours ?? "",
      messenger: s?.contact?.messenger ?? MESSENGER_URL,
    },
    social: {
      facebook: s?.social?.facebook ?? "",
      instagram: s?.social?.instagram ?? "",
      tiktok: s?.social?.tiktok ?? "",
      youtube: s?.social?.youtube ?? "",
    },
    shippingZones: (s?.shippingZones ?? []).map((z: any) => ({
      id: z.id ?? "",
      label: z.label ?? "",
      fee: z.fee ?? 0,
      description: z.description ?? "",
      active: z.active !== false,
    })),
    codEnabled: s ? s.codEnabled !== false : true,
    onlinePaymentEnabled: false,
    show3DPreview: s ? s.show3DPreview !== false : true,
    whatsappMessage: s?.whatsappMessage ?? "Hello MR Imperial, I'd like to order {product} ({variant}) × {quantity}.",
    maxQuantityPerOrder: s?.maxQuantityPerOrder ?? 5,
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */
