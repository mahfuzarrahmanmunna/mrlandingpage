import { connectDB } from "@/lib/db";
import { Product } from "@/lib/models/Product";
import type { ProductInput } from "@/lib/validation/admin";

/**
 * Saves the storefront product. Stock the admin did not edit keeps its live value, so
 * orders placed while the editor was open are not undone. An order arriving during the
 * save changes updatedAt, which makes the write miss and retry with the new stock.
 */
export async function saveProduct(data: ProductInput) {
  await connectDB();
  for (let attempt = 0; attempt < 5; attempt++) {
    const existing = await Product.findOne().sort({ featured: -1, updatedAt: -1 }).select("updatedAt variants").lean();
    const clean = {
      ...data,
      compareAtPrice: data.compareAtPrice ?? undefined,
      videoUrl: data.videoUrl || undefined,
      modelUrl: data.modelUrl || undefined,
      variants: data.variants.map(({ stockBase, ...v }) => {
        const live = existing?.variants.find((e) => e.key === v.key);
        return {
          ...v,
          stock: live && v.stock === stockBase ? live.stock : v.stock,
          compareAtPrice: v.compareAtPrice ?? undefined,
          swatch: v.swatch || undefined,
        };
      }),
      highlights: data.highlights.filter(Boolean),
      featured: true,
    };
    if (!existing) return (await Product.create(clean)).toObject();

    const saved = await Product.findOneAndUpdate(
      { _id: existing._id, updatedAt: existing.updatedAt ?? null },
      {
        $set: clean,
        $unset: {
          ...(clean.compareAtPrice === undefined ? { compareAtPrice: 1 } : {}),
          ...(clean.videoUrl ? {} : { videoUrl: 1 }),
          ...(clean.modelUrl ? {} : { modelUrl: 1 }),
        },
      },
      { returnDocument: "after", runValidators: true },
    ).lean();
    if (saved) return saved;
  }
  throw new Error("The product kept changing while it was being saved.");
}
