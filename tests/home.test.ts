import { readFileSync } from "node:fs";
import { MongoMemoryServer } from "mongodb-memory-server";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { toHomeForm } from "@/components/admin/home-form";
import { HOME_SECTIONS } from "@/components/admin/home-sections";
import { saveHomeContent } from "@/lib/admin/home";
import { connectDB, disconnectDB } from "@/lib/db";
import { SiteSettings } from "@/lib/models/SiteSettings";
import { toPublicSettings } from "@/lib/projections";
import { OPTIONAL_KEYS, TEXT_DEFAULTS, TEXT_KEYS, errorText, textFor } from "@/lib/site-text";
import { homeSchema } from "@/lib/validation/admin";
import { fieldErrors } from "@/lib/validation/order";

const form = toHomeForm(null);
const withTexts = (texts: Record<string, string>) => homeSchema.safeParse({ ...form, texts: { ...form.texts, ...texts } });

describe("home page text", () => {
  it("offers every line in the editor exactly once", () => {
    const listed = HOME_SECTIONS.flatMap((s) => s.lines.map(([key]) => key));
    expect([...listed].sort()).toEqual([...TEXT_KEYS].sort());
  });

  it("stores only edited lines", () => {
    expect(homeSchema.parse(form).texts).toEqual({});
    expect(withTexts({ heroOrder: " কিনুন " }).data!.texts).toEqual({ heroOrder: "কিনুন" });
  });

  it("allows hiding optional lines but not emptying required ones", () => {
    expect(OPTIONAL_KEYS.has("orderIntro")).toBe(true);
    expect(withTexts({ orderIntro: "" }).data!.texts).toEqual({ orderIntro: "" });
    expect(fieldErrors(withTexts({ heroOrder: "" }).error!)).toHaveProperty(["texts.heroOrder"]);
  });

  it("rejects unknown lines and placeholders", () => {
    expect(fieldErrors(withTexts({ nope: "x" }).error!)).toHaveProperty(["texts.nope"]);
    expect(fieldErrors(withTexts({ __proto__x: "x" }).error!)).toHaveProperty(["texts.__proto__x"]);
    expect(fieldErrors(withTexts({ fewLeft: "{stock}টি আছে" }).error!)).toHaveProperty(["texts.fewLeft"]);
  });

  it("fills placeholders in edited lines", () => {
    expect(textFor({ fewLeft: "আর {count}টি" })("fewLeft", { count: "২" })).toBe("আর ২টি");
    expect(textFor({})("fewLeft", { count: "২" })).toBe("মাত্র ২টি বাকি");
  });

  it("rewords error messages and keeps their numbers", () => {
    expect(errorText({}, "আপনার নাম লিখুন।")).toBe("আপনার নাম লিখুন।");
    expect(errorText({ errName: "নাম দিন" }, "আপনার নাম লিখুন।")).toBe("নাম দিন");
    expect(errorText({ errOnlyLeft: "আর {count}টি আছে" }, "এই রঙের মাত্র ৩টি বাকি আছে।")).toBe("আর ৩টি আছে");
    expect(errorText({ errCityLong: "শহর ছোট করুন" }, "জেলা/শহরের নাম অনেক বড়।")).toBe("শহর ছোট করুন");
  });

  it("has an editable line for every order and enquiry error", () => {
    const known = new Set(TEXT_KEYS.filter((k) => k.startsWith("err")).map((k) => TEXT_DEFAULTS[k].replace(/\{\w+\}/g, "#")));
    const files = ["lib/validation/order.ts", "lib/orders/service.ts", "app/api/orders/route.ts", "app/api/leads/route.ts"];
    const messages = files.flatMap((f) =>
      [...readFileSync(new URL(`../src/${f}`, import.meta.url), "utf8").matchAll(/["`]([^"`\n]*[\u0980-\u09ff][^"`\n]*)["`]/g)]
        .map((m) => m[1]!.replace(/\$\{[^}]+\}/g, "#"))
        .filter((m) => m !== "৳"),
    );
    expect(messages.length).toBeGreaterThan(30);
    expect(messages.filter((m) => !known.has(m))).toEqual([]);
  });
});

describe("saving the home page", () => {
  let mongo: MongoMemoryServer;
  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    process.env.MONGODB_URI = mongo.getUri();
    await connectDB();
  });
  afterAll(async () => {
    await disconnectDB();
    await mongo.stop();
  });
  const load = async () => (await SiteSettings.findOne({ key: "main" }).lean())!;

  it("saves, reloads and resets lines without touching store settings", async () => {
    await SiteSettings.create({
      key: "main",
      brandName: "Test Brand",
      contact: { phone: "+8801700000000" },
      shippingZones: [{ id: "inside-dhaka", label: "Dhaka", fee: 80 }],
    });

    await saveHomeContent(withTexts({ heroOrder: "কিনুন", orderIntro: "" }).data!);
    let doc = await load();
    expect(toPublicSettings(doc).texts).toEqual({ heroOrder: "কিনুন", orderIntro: "" });
    expect(toHomeForm(doc).texts).toMatchObject({ heroOrder: "কিনুন", orderIntro: "", finalOrder: TEXT_DEFAULTS.finalOrder });
    expect(doc).toMatchObject({ brandName: "Test Brand", contact: { phone: "+8801700000000" }, shippingZones: [{ fee: 80 }] });

    await saveHomeContent(homeSchema.parse(form));
    doc = await load();
    expect(toPublicSettings(doc).texts).toEqual({});
    expect(doc.brandName).toBe("Test Brand");
  });

  it("keeps the default Messenger link until the owner clears it", async () => {
    const doc = await load();
    expect(toPublicSettings(doc).contact.messenger).toMatch(/^https:/);
    expect(toPublicSettings({ ...doc, contact: { ...doc.contact, messenger: "" } }).contact.messenger).toBeUndefined();
  });
});
