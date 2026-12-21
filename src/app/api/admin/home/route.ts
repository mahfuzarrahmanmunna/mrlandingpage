import { saveHomeContent } from "@/lib/admin/home";
import { withAdmin } from "@/lib/auth/guard";
import { errorJson, json, readJson } from "@/lib/http";
import { revalidateStorefrontNow } from "@/lib/revalidate";
import { homeSchema } from "@/lib/validation/admin";
import { fieldErrors } from "@/lib/validation/order";

export const PUT = withAdmin(
  async (req) => {
    // Bangla text is 3 bytes per character, and the four policies can be long.
    const parsed = homeSchema.safeParse(await readJson(req, 400_000).catch(() => null));
    if (!parsed.success) {
      return errorJson(422, "Please fix the highlighted fields.", { fields: fieldErrors(parsed.error) });
    }
    await saveHomeContent(parsed.data);
    revalidateStorefrontNow();
    return json({ ok: true });
  },
  { ownerOnly: true },
);
