import { withAdmin } from "@/lib/auth/guard";
import { env } from "@/lib/env";
import { errorJson, json } from "@/lib/http";
import { IMAGE_TYPES, MAX_UPLOAD_BYTES } from "@/lib/upload";

/** Forwards one image to ImgBB. The API key stays on the server. */
export const POST = withAdmin(async (req) => {
  if (!env.imgbbApiKey) {
    return errorJson(503, "Image upload is not configured. Set IMGBB_API_KEY and restart the server.");
  }
  // Allow a little room for the multipart envelope around the file.
  if (Number(req.headers.get("content-length") ?? 0) > MAX_UPLOAD_BYTES + 10_000) {
    return errorJson(413, "Image is too large (max 4 MB).");
  }

  const form = await req.formData().catch(() => null);
  const file = form?.get("image");
  if (!(file instanceof File) || file.size === 0) return errorJson(400, "No image received.");
  if (!IMAGE_TYPES.includes(file.type)) return errorJson(415, "Use a JPG, PNG, WebP or GIF image.");
  if (file.size > MAX_UPLOAD_BYTES) return errorJson(413, "Image is too large (max 4 MB).");

  const body = new FormData();
  body.set("key", env.imgbbApiKey);
  body.set("image", file, file.name || "image");

  try {
    const res = await fetch("https://api.imgbb.com/1/upload", {
      method: "POST",
      body,
      signal: AbortSignal.timeout(45_000),
    });
    const data = await res.json().catch(() => null);
    const url = data?.data?.url;
    if (!res.ok || typeof url !== "string" || !url.startsWith("https://")) {
      console.error("[admin/upload] ImgBB", res.status, data?.error?.message);
      // 100: invalid key, 103: ImgBB has blocked the account behind the key.
      const keyRejected = [100, 103].includes(data?.error?.code);
      return errorJson(
        502,
        keyRejected
          ? "ImgBB rejected the API key (invalid or blocked). Set a new IMGBB_API_KEY and restart the server."
          : "ImgBB did not accept the image. Please try another file.",
      );
    }
    return json({ ok: true, url });
  } catch (err) {
    console.error("[admin/upload]", (err as Error).message);
    return errorJson(502, "Could not reach ImgBB. Please try again.");
  }
});
