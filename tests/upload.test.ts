import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MAX_UPLOAD_BYTES } from "@/lib/upload";

const getAdmin = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth/session", () => ({ getAdmin }));

import { POST } from "@/app/api/admin/upload/route";

function request(file?: File, origin = "http://localhost:3000") {
  const body = new FormData();
  if (file) body.set("image", file);
  return new Request("http://localhost:3000/api/admin/upload", { method: "POST", body, headers: { origin } });
}
const png = (bytes = 10, type = "image/png") => new File([new Uint8Array(bytes)], "watch.png", { type });
const send = (req: Request) => POST(req, undefined);

describe("admin image upload", () => {
  const fetchMock = vi.fn();
  beforeEach(() => {
    getAdmin.mockResolvedValue({ id: "a1", role: "owner" });
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
    vi.stubEnv("IMGBB_API_KEY", "test-key");
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("uploads to ImgBB and returns the URL", async () => {
    fetchMock.mockResolvedValue(Response.json({ data: { url: "https://i.ibb.co/x/watch.png" } }));
    const res = await send(request(png()));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, url: "https://i.ibb.co/x/watch.png" });
    expect(fetchMock.mock.calls[0]![1].body.get("key")).toBe("test-key");
  });

  it("rejects signed-out and cross-origin requests", async () => {
    expect((await send(request(png(), "https://evil.example"))).status).toBe(403);
    getAdmin.mockResolvedValue(null);
    expect((await send(request(png()))).status).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects missing, unsupported and oversized files", async () => {
    expect((await send(request())).status).toBe(400);
    expect((await send(request(png(10, "image/svg+xml")))).status).toBe(415);
    expect((await send(request(png(MAX_UPLOAD_BYTES + 1)))).status).toBe(413);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("reports ImgBB failures without leaking the key", async () => {
    fetchMock.mockResolvedValue(Response.json({ error: { message: "Invalid API v1 key." } }, { status: 400 }));
    const res = await send(request(png()));
    expect(res.status).toBe(502);
    expect(await res.text()).not.toContain("test-key");
  });
});
