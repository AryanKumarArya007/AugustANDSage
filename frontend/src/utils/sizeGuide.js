// Approximate body ranges in inches. Actual garment measurements are shown separately.
const sizes = ["XS", "S", "M", "L", "XL", "XXL", "3XL", "4XL", "5XL", "6XL"];
const chest = {
  Women: [30, 32, 34, 36, 38, 40, 42, 44, 46, 48, 50],
  Men: [34, 36, 38, 40, 42, 44, 46, 48, 50, 52, 54],
};
const waist = {
  Women: [24, 26, 28, 30, 32, 34, 36, 38, 40, 42, 44],
  Men: [28, 30, 32, 34, 36, 38, 40, 42, 44, 46, 48],
};

export function sizeGuide({ category, subCategory, sizes: options }) {
  const first = options[0];
  const guide = (label, note, value) => ({
    label,
    note,
    rows: [...options]
      .sort(
        (a, b) =>
          sizes.indexOf(a) - sizes.indexOf(b) ||
          String(a).localeCompare(String(b), "en-IN", { numeric: true }),
      )
      .map((size) => [size, value(size)]),
  });
  if (subCategory === "Fragrances")
    return guide("Volume", "Bottle capacity", (size) => size);
  if (subCategory === "Sneakers") {
    const eu = Number(first) > 30;
    return guide(
      "Foot length",
      (eu ? "EU sizes. " : "India / UK sizes. ") +
        "Approximate heel-to-toe length. Measure the longer foot while standing.",
      (size) =>
        (eu
          ? ((Number(size) - 1.5) * 2) / 3
          : ((Number(size) + 23) * 2.54) / 3
        ).toFixed(1) + " cm",
    );
  }
  if (options.every((s) => /^\d+-\d+Y$/i.test(s)))
    return guide(
      "Height",
      "Approximate body height, measured barefoot.",
      (s) => 80 + 6 * parseInt(s) + "–" + (86 + 6 * parseInt(s)) + " cm",
    );
  if (
    /Jeans|Trousers|Belts/.test(subCategory) &&
    options.every((s) => Number(s) > 0)
  )
    return guide(
      "Waist",
      "Approximate waist for each inch size. Measure where the waistband sits.",
      (s) => Math.round(Number(s) * 2.54) + " cm",
    );
  const lower = /Jeans|Trousers|Shorts/.test(subCategory);
  const ranges = (lower ? waist : chest)[category];
  if (
    ranges &&
    options.every(
      (s) => sizes.includes(s) && sizes.indexOf(s) + 1 < ranges.length,
    )
  ) {
    return guide(
      lower ? "Waist" : "Chest",
      lower
        ? "Approximate body fit. Measure around your natural waist."
        : "Approximate body fit. Measure around the fullest part of your chest, keeping the tape level.",
      (size) => {
        const i = sizes.indexOf(size);
        const a = ranges[i],
          b = ranges[i + 1];
        return (
          a +
          "–" +
          b +
          " in · " +
          Math.round(a * 2.54) +
          "–" +
          Math.round(b * 2.54) +
          " cm"
        );
      },
    );
  }
  return null;
}
