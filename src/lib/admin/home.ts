import { connectDB } from "@/lib/db";
import { SiteSettings } from "@/lib/models/SiteSettings";
import type { HomeInput } from "@/lib/validation/admin";

/** Saves the home page copy without touching the fields owned by Store settings. */
export async function saveHomeContent({ texts, ...content }: HomeInput) {
  await connectDB();
  const edited = Object.keys(texts).length > 0;
  await SiteSettings.updateOne(
    { key: "main" },
    // Mongoose drops empty objects from $set, so "everything back to default" is an $unset.
    { $set: { ...content, key: "main", ...(edited ? { texts } : {}) }, ...(edited ? {} : { $unset: { texts: 1 } }) },
    { upsert: true, runValidators: true, setDefaultsOnInsert: true },
  );
}
