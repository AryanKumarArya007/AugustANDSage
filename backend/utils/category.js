export function section(p) {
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
