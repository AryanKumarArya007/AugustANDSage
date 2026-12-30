import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { section } from "../../backend/utils/category.js";
import { thumbnail } from "../src/utils/thumbnail.js";
import { storefrontProducts } from "../../backend/utils/storefront.js";
import { isFitPhoto, productPhoto } from "../src/utils/gallery.js";
import { sizeGuide } from "../src/utils/sizeGuide.js";

const read = (path) => readFileSync(new URL(path, import.meta.url));
const catalog = JSON.parse(read("../src/assets/catalog.json"));
const categories = JSON.parse(read("../../admin/src/categories.json"));

test("Six products per original category and two long coats per adult department", () => {
  for (const [department, types] of Object.entries(categories)) {
    const adult = ["Men", "Women"].includes(department);
    assert.equal(types.includes("Long Coats"), adult);
    assert.equal(types.length, adult ? 8 : 6);
    for (const type of types) {
      assert.equal(
        catalog.filter(
          (p) => p.category === department && p.subCategory === type,
        ).length,
        type === "Long Coats" ? 2 : 6,
        department + " / " + type,
      );
    }
  }
  for (const field of ["_id", "name", "description"])
    assert.equal(
      new Set(catalog.map((p) => p[field])).size,
      catalog.length,
      field,
    );
  for (const item of catalog) {
    assert.ok(categories[item.category].includes(item.subCategory));
    assert.ok(item.price >= 800 && item.price <= 3000 && item.sizes.length > 0);
    assert.equal(section(item), item.subCategory);
  }
});

test("Galleries use distinct 800 by 1200 photos and lightweight thumbnails", () => {
  const files = new Set();
  for (const item of catalog) {
    if (item.subCategory === "Long Coats") assert.equal(item.image.length, 4);
    if (item.category !== "Accessories" && item.subCategory !== "Sneakers") {
      assert.ok([3, 4].includes(item.image.length), item.name);
      assert.ok(item.composition, item.name);
      assert.ok(!item.image.some(isFitPhoto), item.name);
    }
    for (const src of item.image) {
      const data = read("../public" + src);
      assert.equal(data.toString("ascii", 8, 16), "WEBPVP8 ");
      assert.equal(data.readUInt16LE(26) & 0x3fff, 800);
      assert.equal(data.readUInt16LE(28) & 0x3fff, 1200);
      if (item.image.length > 1) {
        const thumb = read("../public" + thumbnail(src));
        assert.equal(thumb.readUInt16LE(26) & 0x3fff, 128);
        assert.equal(thumb.readUInt16LE(28) & 0x3fff, 192);
        assert.ok(thumb.length < 15000);
      }
      assert.ok(!files.has(data.toString("base64")), src);
      files.add(data.toString("base64"));
    }
  }
});

test("Hide incomplete clothing galleries and preserve old order photos", () => {
  const item = {category:"Kids", image:["a","b","b"]};
  assert.deepEqual(storefrontProducts([item]), []);
  assert.equal(storefrontProducts([{...item,category:"Accessories"}]).length,1);
  assert.equal(productPhoto(["/catalog/fit-1.webp","actual.webp"]), "actual.webp");
  for (const item of catalog) {
    const src = productPhoto(item.image);
    assert.ok(src && !isFitPhoto(src), item.name);
    if (item.image.some(isFitPhoto)) {
      assert.equal(src, "/catalog/" + item._id.slice(3) + ".webp");
    }
  }
});

test("Cloudinary thumbnails request resized images without modifying other hosts", () => {
  const src = "https://res.cloudinary.com/store/image/upload/v1/top.jpg";
  assert.match(thumbnail(src), /w_128,h_192.*v1\/top.jpg$/);
  assert.equal(thumbnail("/uploads/demo.jpg"), "/uploads/demo.jpg");
});

test("Size guides cover all selectable sizes without changing their order in the catalog", () => {
  for (const p of catalog) {
    const before = [...p.sizes];
    const guide = sizeGuide(p);
    assert.deepEqual(p.sizes, before);
    if (p.sizes.length === 1 && p.sizes[0] === "One size") continue;
    assert.ok(guide, p.name);
    assert.deepEqual(
      new Set(guide.rows.map(([size]) => size)),
      new Set(before),
    );
    for (const [, value] of guide.rows)
      assert.doesNotMatch(value, /undefined|NaN/);
  }
});

test("Old product types are mapped without changing the original records", () => {
  const item = {
    category: "Men",
    subCategory: "Topwear",
    name: "Olive crochet t-shirt",
  };
  assert.equal(section(item), "T-Shirts & Polos");
  assert.equal(item.subCategory, "Topwear");
  assert.equal(section({ ...item, name: "Oxford shirt" }), "Shirts");
  assert.equal(
    section({
      ...item,
      category: "Women",
      subCategory: "Winterwear",
      name: "Cardigan",
    }),
    "Cardigans & Sweaters",
  );
});
