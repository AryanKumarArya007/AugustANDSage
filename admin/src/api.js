import axios from "axios";
export const backendUrl = import.meta.env.VITE_BACKEND_URL;
export const store =
  import.meta.env.VITE_STOREFRONT_URL ||
  (import.meta.env.DEV
    ? "http://localhost:5173"
    : "https://august-frontend2.vercel.app");
export function photo(src) {
  return src?.startsWith("/") ? new URL(src, store).href : src;
}
export async function post(path, token, body = {}) {
  if (!token && path !== "user/admin")
    throw new Error("Staff sign-in required.");
  const { data } = await axios.post(backendUrl + "/api/" + path, body, {
    headers: { token },
  });
  if (!data.success) throw new Error(data.message || "Please try again");
  return data;
}
export async function loadProducts(token) {
  const [saved, base] = await Promise.all([
    post("product/manage", token),
    axios
      .get(store + "/store-catalog.json")
      .then(({ data }) => (Array.isArray(data) ? data : null))
      .catch(() => null),
  ]);
  const ids = new Set(saved.products.map((p) => p._id));
  const archived = new Set(saved.archived);
  return {
    partial: !base,
    items: [
      ...saved.products,
      ...(base || []).filter((p) => !ids.has(p._id)),
    ].map((p) => ({ ...p, archived: archived.has(p._id) })),
  };
}
