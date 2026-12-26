import { MongoMemoryServer } from "mongodb-memory-server";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { fillKeys } from "@/components/admin/keys";
import { prepareProduct, syncBasePrice, toProductForm } from "@/components/admin/product-form";
import { saveProduct } from "@/lib/admin/product";
import { connectDB, disconnectDB } from "@/lib/db";
import { Product } from "@/lib/models/Product";
import { toPublicProduct } from "@/lib/projections";
import { productSchema } from "@/lib/validation/admin";

const img = (n: string) => ({ url: `https://i.ibb.co/${n}.jpg`, alt: n });
const doc = {
  title: "Test Watch",
  slug: "test-watch",
  sku: "TW",
  price: 1590,
  compareAtPrice: 2100,
  status: "active" as const,
  images: [img("new")],
  variants: [
    { key: "blue", name: "Blue", sku: "B", price: 1590, compareAtPrice: 2100, stock: 10, images: [img("old")] },
    { key: "gold", name: "Gold", sku: "G", price: 1900, stock: 5 },
  ],
};

describe("product form", () => {
  const form = toProductForm(doc);

  it("moves only variants that were on the old base price", () => {
    const next = syncBasePrice({ ...form, price: "1490", compareAtPrice: "2000" }, form);
    expect(next.variants.map((v) => [v.price, v.compareAtPrice])).toEqual([["1490", "2000"], [1900, ""]]);
    expect(syncBasePrice({ ...form, price: "" }, form).variants[0]!.price).toBe(1590);
  });

  it("fills blank keys, also for Bangla names, and keeps existing ones", () => {
    const rows = [{ k: "blue", n: "Navy" }, { k: "", n: "Blue" }, { k: "", n: "নীল" }, { k: "", n: "সবুজ" }];
    expect(fillKeys(rows, "k", (r) => r.n, "variant").map((r) => r.k)).toEqual(["blue", "blue-2", "variant-1", "variant-2"]);
  });

  it("is accepted by the server schema", () => {
    const added = { ...form.variants[0]!, key: "", name: "নীল", stockBase: null };
    expect(productSchema.safeParse(prepareProduct({ ...form, variants: [...form.variants, added] }, form)).success).toBe(true);
  });
});

describe("saveProduct", () => {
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
  beforeEach(async () => {
    await Product.deleteMany({});
    await Product.create(doc);
  });
  const load = async () => (await Product.findOne().lean())!;
  const sell = () => Product.updateOne({ "variants.key": "blue" }, { $inc: { "variants.$.stock": -3 } });

  it("keeps stock sold while the editor was open, but applies edited stock", async () => {
    const form = toProductForm(await load());
    await sell();
    form.variants[1]!.stock = "8";
    const saved = await saveProduct(productSchema.parse(form));
    expect(saved.variants.map((v) => v.stock)).toEqual([7, 8]);
    expect((await load()).variants[0]).not.toHaveProperty("stockBase");
  });

  it("does not lose orders that arrive during a save", async () => {
    const input = productSchema.parse(toProductForm(await load()));
    await Promise.all([saveProduct(input), sell(), saveProduct(input)]);
    expect((await load()).variants[0]!.stock).toBe(7);
  });

  it("shows new product photos first when there is one variant", async () => {
    const p = await load();
    const single = toPublicProduct({ ...p, variants: p.variants.slice(0, 1) as typeof p.variants });
    expect(single.variants[0]!.images.map((i) => i.alt)).toEqual(["new", "old"]);
    expect(toPublicProduct(p).variants[0]!.images.map((i) => i.alt)).toEqual(["old"]);
  });
});
