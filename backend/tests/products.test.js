import test from "node:test";
import assert from "node:assert/strict";
import {
  details,
  storefrontProduct,
} from "../controllers/productController.js";
const item = {
  name: "Cotton shirt",
  description: "Button front",
  category: "Men",
  subCategory: "Shirts",
  price: "1400",
  sizes: '["S","M"]',
  composition: "Cotton",
  origin: "India",
  care: "Dry flat",
  measurements: "Relaxed",
  shippingNote: "Ships in two days",
};
test("Manual size charts cover every available size exactly once", () => {
  const rows = [
    { size: "S", value: "94 cm" },
    { size: "M", value: "98 cm" },
  ];
  assert.deepEqual(
    details({ ...item, sizeChart: JSON.stringify(rows) }).sizeChart,
    rows,
  );
  for (const chart of [[rows[0]], [rows[1], rows[1]]])
    assert.throws(() => details({ ...item, sizeChart: JSON.stringify(chart) }));
  assert.deepEqual(details(item).sizeChart, []);
});
test("Store edits keep public product IDs and display fields", () => {
  const product = {
    ...details(item),
    _id: "internal",
    catalogId: "as-shirt",
    image: ["1", "2", "3"],
  };
  const visible = storefrontProduct(product);
  assert.equal(visible._id, "as-shirt");
  for (const k of [
    "composition",
    "origin",
    "care",
    "measurements",
    "shippingNote",
  ])
    assert.equal(visible[k], item[k]);
  assert.equal(
    storefrontProduct({ catalogId: "as-shirt", image: [] }, true),
    null,
  );
  assert.equal(storefrontProduct({ ...product, image: ["1"] }), undefined);
  assert.equal(
    storefrontProduct({ ...product, image: ["1"] }, true).incomplete,
    true,
  );
});
