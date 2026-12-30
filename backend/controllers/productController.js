import { v2 as cloudinary } from "cloudinary";
import productModel from "../models/productModel.js";
import { section } from "../utils/category.js";
import { storefrontProducts } from "../utils/storefront.js";

const bundled = /^as-[\w-]{1,150}$/;
function filterFor(id) {
  if (bundled.test(id)) return { catalogId: id };
  if (/^[a-f\d]{24}$/i.test(id)) return { _id: id };
  throw new Error("Invalid product code");
}

export function storefrontProduct(product, includeIncomplete = false) {
  if (!product?.name || !product.image) return null;
  const price = product.price < 100 ? product.price * 100 - 1 : product.price;
  const category = /^(kids|children|child)$/i.test(product.category)
    ? "Kids"
    : product.category;
  const normalized = {
    ...product,
    category,
    _id: product.catalogId || product._id,
    subCategory: section({ ...product, category }),
    price: Math.min(3000, Math.max(800, price)),
  };
  return storefrontProducts([normalized], includeIncomplete)[0];
}

export function details(body) {
  const result = {};
  for (const field of [
    "name",
    "description",
    "category",
    "subCategory",
    "care",
    "composition",
    "origin",
    "measurements",
    "shippingNote",
  ]) {
    result[field] = typeof body[field] === "string" ? body[field].trim() : "";
  }
  const price = Number(body.price);
  if (!Number.isInteger(price) || price < 800 || price > 3000)
    throw new Error("Enter a price from ₹800 to ₹3,000");
  if (
    !result.name ||
    !result.description ||
    !result.subCategory ||
    !["Women", "Men", "Kids", "Accessories"].includes(result.category)
  )
    throw new Error("Complete the product details");
  const sizes = JSON.parse(body.sizes);
  if (
    !Array.isArray(sizes) ||
    !sizes.length ||
    sizes.some(
      (s) =>
        typeof s !== "string" ||
        !s.trim() ||
        s.length > 80 ||
        s.trim().startsWith("$") ||
        s.trim() in Object.prototype ||
        s.trim() === "prototype",
    )
  )
    throw new Error("Enter valid sizes");
  result.sizes = [...new Set(sizes.map((s) => s.trim()))];
  const chart = JSON.parse(body.sizeChart || "[]");
  if (
    !Array.isArray(chart) ||
    chart.some(
      (row) =>
        !result.sizes.includes(row.size) ||
        typeof row.value !== "string" ||
        !row.value.trim(),
    ) ||
    (chart.length &&
      (chart.length !== result.sizes.length ||
        new Set(chart.map((r) => r.size)).size !== chart.length))
  )
    throw new Error(
      "Supply a measurement for each size or use the automatic guide",
    );
  return {
    ...result,
    price,
    sizeChart: chart.map(({ size, value }) => ({ size, value: value.trim() })),
    bestseller: body.bestseller === "true",
  };
}

export async function saveProduct(req, res) {
  try {
    const id = req.body.id;
    const filter = id && filterFor(id);
    const prior = filter && (await productModel.findOne(filter).lean());
    if (id && !prior && !bundled.test(id))
      throw new Error("Product no longer exists");
    const data = details(req.body);
    const kept = JSON.parse(req.body.keep || "[]");
    const slots = [];
    for (let i = 0; i < 4; i++) {
      const file = req.files?.["image" + (i + 1)]?.[0];
      if (file) {
        if (slots.some((previous) => previous.buffer?.equals(file.buffer)))
          throw new Error("Use different product photos");
        slots.push(file);
      } else if (kept[i]) {
        if (
          !prior?.image?.includes(kept[i]) &&
          !(bundled.test(id) && /^\/catalog\/[\w.-]+\.webp$/.test(kept[i]))
        )
          throw new Error("Choose a photo from this product");
        slots.push(kept[i]);
      }
    }
    const minimum =
      data.category === "Accessories" || data.subCategory === "Sneakers"
        ? 1
        : 3;
    if (slots.length < minimum)
      throw new Error(
        minimum === 1
          ? "Add a product photo"
          : "Use at least three on-model photos",
      );
    data.image = await Promise.all(
      slots.map(async (slot) =>
        typeof slot === "string"
          ? slot
          : (
              await cloudinary.uploader.upload(
                "data:" +
                  slot.mimetype +
                  ";base64," +
                  slot.buffer.toString("base64"),
                { resource_type: "image" },
              )
            ).secure_url,
      ),
    );
    if (new Set(data.image).size !== data.image.length)
      throw new Error("Use different product photos");
    const product = filter
      ? await productModel.findOneAndUpdate(
          filter,
          { $set: data, $setOnInsert: { date: Date.now() } },
          { new: true, upsert: bundled.test(id), runValidators: true },
        )
      : await productModel.create({ ...data, date: Date.now() });
    res.json({ success: true, product: storefrontProduct(product.toObject()) });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
}

// Bundled products retain their original public IDs so saved bags and reviews still match.
export async function listProducts(req, res) {
  try {
    const entries = await productModel.find({}).lean();
    const products = entries
      .filter((p) => !p.archived)
      .map((p) => storefrontProduct(p))
      .filter(Boolean);
    res.json({
      success: true,
      products,
      archived: entries
        .filter((p) => p.archived && p.catalogId)
        .map((p) => p.catalogId),
    });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
}

export async function manageProducts(req, res) {
  try {
    const all = await productModel.find({}).lean();
    res.json({
      success: true,
      products: all.map((p) => storefrontProduct(p, true)).filter(Boolean),
      archived: all.filter((p) => p.archived).map((p) => p.catalogId || p._id),
    });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
}

export async function removeProduct(req, res) {
  try {
    const { id } = req.body;
    const filter = filterFor(id);
    const archived = req.body.restore !== true;
    await productModel.updateOne(
      filter,
      { $set: { archived } },
      { upsert: bundled.test(id) && archived },
    );
    res.json({ success: true });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
}

export async function singleProduct(req, res) {
  try {
    const found = await productModel
      .findOne({ ...filterFor(req.body.productId), archived: { $ne: true } })
      .lean();
    res.json({ success: true, product: storefrontProduct(found) });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
}
