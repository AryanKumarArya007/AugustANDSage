import productModel from "../models/productModel.js";
import { storefrontProduct } from "./productController.js";

export const delivery = 10;
export const storeUrl = "https://august-frontend2.vercel.app";
export function returnOrigin(origin) {
  if (process.env.STOREFRONT_URL)
    return new URL(process.env.STOREFRONT_URL).origin;
  if (
    !process.env.VERCEL &&
    /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)
  )
    return origin;
  return storeUrl;
}

// The bundled catalogue lives in a separate Vercel project. Never take its
// origin from request headers. MongoDB overrides and archives always win.
let cache;
async function baseCatalog() {
  if (cache?.expires > Date.now()) return cache.products;
  const response = await fetch(storeUrl + "/store-catalog.json", {
    redirect: "error",
    signal: AbortSignal.timeout(6000),
  });
  if (!response.ok) throw new Error("Catalogue unavailable");
  const products = await response.json();
  if (!Array.isArray(products) || !products.length)
    throw new Error("Invalid catalogue");
  cache = { products, expires: Date.now() + 60000 };
  return products;
}

export class CheckoutError extends Error {}
export async function quote({ items, amount, address, userId }) {
  const fields = [
    "firstName",
    "lastName",
    "street",
    "city",
    "state",
    "country",
    "zipcode",
    "phone",
    "email",
  ];
  if (
    !fields.every(
      (k) =>
        typeof address?.[k] === "string" &&
        address[k].trim() &&
        address[k].length <= 500,
    )
  )
    throw new CheckoutError("Please complete your delivery details.");
  if (!Array.isArray(items) || !items.length || items.length > 99)
    throw new CheckoutError("Check your bag before placing an order.");
  const [base, saved] = await Promise.all([
    baseCatalog(),
    productModel.find({}).lean(),
  ]);
  const products = new Map(base.map((p) => [p._id, p]));
  for (const row of saved) {
    const id = String(row.catalogId || row._id);
    if (row.archived) products.delete(id);
    else {
      const product = storefrontProduct(row);
      if (product) products.set(id, product);
    }
  }
  let total = delivery * 100;
  const lines = items.map((line) => {
    const product = products.get(line?._id);
    if (
      !product ||
      !product.sizes.includes(line.size) ||
      !Number.isSafeInteger(line.quantity) ||
      line.quantity < 1 ||
      !Number.isFinite(product.price) ||
      product.price <= 0
    )
      throw new CheckoutError(
        "An item or size is unavailable. Refresh your bag.",
      );
    const { name, price, image } = product;
    total += Math.round(price * 100) * line.quantity;
    return {
      _id: line._id,
      name,
      price,
      image,
      size: line.size,
      quantity: line.quantity,
    };
  });
  if (
    !Number.isSafeInteger(total) ||
    total !== Math.round(amount * 100) ||
    typeof amount !== "number"
  )
    throw new CheckoutError(
      "Your total has changed. Refresh your bag before paying.",
    );
  return {
    userId,
    items: lines,
    amount: total / 100,
    address: Object.fromEntries(fields.map((k) => [k, address[k].trim()])),
    date: Date.now(),
  };
}
