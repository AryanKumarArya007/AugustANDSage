import { useContext, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ShopContext } from "../context/ShopContext";
import ProductItem from "../components/ProductItem";

function section(p) {
  const { category: d, subCategory: s, name } = p;
  if (!["Topwear", "Winterwear", "Bottomwear"].includes(s)) return s;
  if (/jean/i.test(name)) return "Jeans";
  if (/dress/i.test(name)) return "Dresses";
  if (/jacket|coat/i.test(name)) return "Jackets";
  if (/hood/i.test(name) && d === "Men") return "Hoodies";
  if (s === "Winterwear" || /sweater|cardigan/i.test(name))
    return (
      {
        Men: "Sweaters",
        Women: "Cardigans & Sweaters",
        Kids: "Sweaters & Sweatshirts",
      }[d] || s
    );
  if (s === "Bottomwear") return d === "Kids" ? "Shorts & Sets" : "Trousers";
  if (d === "Kids") return "T-Shirts & Shirts";
  const shirt = /shirt|blouse/i.test(name) && !/t[ -]?shirt|tee/i.test(name);
  return d === "Women"
    ? shirt
      ? "Shirts & Blouses"
      : "Tops"
    : shirt
      ? "Shirts"
      : "T-Shirts & Polos";
}
export default function Collection() {
  const { products, search, showSearch } = useContext(ShopContext);
  const [params] = useSearchParams();
  const department = params.get("department") || "";
  const type = params.get("type") || "";
  const [sort, setSort] = useState("");
  const group = products.filter(
    (p) =>
      !department ||
      department === p.category ||
      (department === "Kids" && /child/i.test(p.category)),
  );
  const types = [...new Set(group.map(section))].sort();
  const visible = group.filter(
    (p) =>
      (!type || type === section(p)) &&
      (!showSearch ||
        [p.name, p.brand, p.category, section(p)]
          .join(" ")
          .toLowerCase()
          .includes(search.trim().toLowerCase())),
  );
  if (sort)
    visible.sort((a, b) =>
      sort === "low" ? a.price - b.price : b.price - a.price,
    );
  return (
    <div className="md:flex gap-10">
      <aside className="md:w-52 shrink-0">
        <h2 className="font-bold mb-4">Categories</h2>
        <div className="flex flex-wrap md:flex-col gap-3 text-sm uppercase mb-8">
          {["", ...types].map((t) => (
            <Link
              key={t}
              className={
                type === t
                  ? "font-bold underline underline-offset-4"
                  : "hover:underline"
              }
              to={"/collection?" + new URLSearchParams({ department, type: t })}
            >
              {t || "View all"}
            </Link>
          ))}
        </div>
      </aside>
      <section className="flex-1">
        <div className="flex flex-wrap gap-4 items-center justify-between mb-8">
          <h1 className="text-3xl font-bold">
            {department || "Collection"}{" "}
            <small className="text-sm font-normal">({visible.length})</small>
          </h1>
          <select
            aria-label="Sort products"
            className="bg-transparent text-sm"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="">Recommended</option>
            <option value="low">Price low to high</option>
            <option value="high">Price high to low</option>
          </select>
        </div>
        {!visible.length && (
          <p>No matches. Try a different category or search.</p>
        )}
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-9">
          {visible.map((p) => (
            <ProductItem key={p._id} id={p._id} {...p} />
          ))}
        </div>
      </section>
    </div>
  );
}
