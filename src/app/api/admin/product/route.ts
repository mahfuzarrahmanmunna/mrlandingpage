import { saveProduct } from "@/lib/admin/product";
import { withAdmin } from "@/lib/auth/guard";
import { connectDB } from "@/lib/db";
import { errorJson, json, readJson } from "@/lib/http";
import { Product } from "@/lib/models/Product";
import { revalidateStorefrontNow } from "@/lib/revalidate";
import { fieldErrors } from "@/lib/validation/order";
import { productSchema } from "@/lib/validation/admin";

/** The storefront sells one featured product; admin edits that document. */
export const GET = withAdmin(async () => {
  await connectDB();
  const product = await Product.findOne().sort({ featured: -1, updatedAt: -1 }).lean();
  return json({ ok: true, product: product ? { ...product, _id: String(product._id) } : null });
});

export const PUT = withAdmin(async (req) => {
  const parsed = productSchema.safeParse(await readJson(req, 200_000).catch(() => null));
  if (!parsed.success) {
    return errorJson(422, "Please fix the highlighted fields.", { fields: fieldErrors(parsed.error) });
  }
  try {
    const saved = await saveProduct(parsed.data);
    revalidateStorefrontNow();
    return json({ ok: true, product: { ...saved, _id: String(saved._id) } });
  } catch (err) {
    const e = err as { code?: number; message?: string };
    if (e.code === 11000) return errorJson(409, "That slug is already used by another product.", { fields: { slug: "Slug already in use." } });
    console.error("[admin/product]", e.message);
    return errorJson(500, "Could not save the product.");
  }
});
