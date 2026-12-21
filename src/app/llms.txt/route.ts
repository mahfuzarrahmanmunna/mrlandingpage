import { siteUrl } from "@/lib/env";
import { bnMoney } from "@/lib/format";
import { seoDescription } from "@/lib/seo";
import { getStorefront } from "@/lib/storefront";

/**
 * /llms.txt — a plain-Markdown summary of the store for AI answer engines
 * (ChatGPT, Perplexity, Claude, Gemini). Built from the same live data as the page.
 */
export async function GET() {
  const base = siteUrl();
  const { product, settings } = await getStorefront();
  const c = settings.contact;
  const lines: string[] = [`# ${settings.brandName}`, ""];

  if (!product || product.isDemo) {
    lines.push(`> ${settings.brandName} — online watch store in Bangladesh. New products coming soon.`, "", `Website: ${base}/`);
    return text(lines);
  }

  lines.push(`> ${seoDescription(product, settings)}`, "");
  lines.push(
    `${settings.brandName} is an online watch store serving customers across Bangladesh.` +
      (settings.codEnabled ? " Orders are paid in cash on delivery (pay when the watch arrives)." : ""),
    "",
    "## Product",
    "",
    `- Name: ${product.title}`,
    ...(product.tagline ? [`- Summary: ${product.tagline}`] : []),
    `- Page: ${base}/`,
  );

  const specs = Object.entries(product.specs).filter(([, v]) => v);
  if (specs.length) {
    lines.push("", "### Specifications", "", ...specs.map(([k, v]) => `- ${k}: ${v}`));
  }

  lines.push("", "### Variants and prices", "");
  for (const v of product.variants) {
    const was = v.compareAtPrice && v.compareAtPrice > v.price ? ` (regular ${bnMoney(v.compareAtPrice, settings.currency)})` : "";
    lines.push(`- ${v.name}: ${bnMoney(v.price, settings.currency)}${was} — ${v.available ? "in stock" : "out of stock"}`);
  }

  if (product.highlights.length) lines.push("", "### Highlights", "", ...product.highlights.map((h) => `- ${h}`));

  const zones = settings.shippingZones.filter((z) => z.active);
  if (zones.length) {
    lines.push("", "## Delivery in Bangladesh", "", ...zones.map((z) => `- ${z.label}: ${bnMoney(z.fee, settings.currency)}${z.description ? ` — ${z.description}` : ""}`));
  }

  const policies = Object.entries(settings.policies).filter(([, v]) => v);
  if (policies.length) lines.push("", "## Policies", "", ...policies.map(([k, v]) => `- ${k}: ${v}`));

  const contact = [
    c.phone && `- Phone: ${c.phone}`,
    c.whatsapp && `- WhatsApp: ${c.whatsapp}`,
    c.email && `- Email: ${c.email}`,
    c.address && `- Address: ${c.address}`,
    c.hours && `- Hours: ${c.hours}`,
    ...Object.entries(settings.social)
      .filter(([, v]) => v)
      .map(([k, v]) => `- ${k}: ${v}`),
  ].filter(Boolean) as string[];
  if (contact.length) lines.push("", "## Contact", "", ...contact);

  lines.push("", "## How to order", "", `Open ${base}/#order, choose a colour, enter name, phone and address, and confirm.`);
  return text(lines);
}

function text(lines: string[]) {
  return new Response(lines.join("\n") + "\n", {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
