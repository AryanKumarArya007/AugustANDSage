import { useContext } from "react";
import { Link } from "react-router-dom";
import { ShopContext } from "../context/ShopContext";
import { sizeGuide } from "../utils/sizeGuide";

const careByType = {
  Fragrances: "Store upright away from heat and direct sunlight.",
  Jewellery: "Wipe with a soft cloth and store separately in a dry pouch.",
  Sunglasses: "Clean with a microfibre cloth and store in a case.",
  Sneakers: "Brush off loose dirt and air dry away from direct heat.",
  Bags: "Wipe with a soft, dry cloth. Avoid soaking.",
  Belts: "Wipe clean with a soft cloth and store flat or loosely rolled.",
  "Cardigans & Sweaters":
    "Check the wash label and dry flat to retain the shape.",
};

function Panel({ title, children }) {
  return (
    <details className="group border-b border-black/20 py-4">
      <summary className="flex cursor-pointer items-center justify-between gap-3 font-semibold">
        {title}
        <span
          aria-hidden="true"
          className="text-xl font-normal group-open:rotate-45"
        >
          +
        </span>
      </summary>
      <div className="mt-4 space-y-3 text-sm leading-relaxed">{children}</div>
    </details>
  );
}

export default function ProductInfo({ product, selected }) {
  const { currency, delivery_fee } = useContext(ShopContext);
  const guide = sizeGuide(product);
  const { category, subCategory, measurements, composition, origin, care } =
    product;
  return (
    <section
      className="my-6 border-t border-black/20"
      aria-label="Product information"
    >
      <Panel title="Product measurements">
        {measurements && <p>{measurements}</p>}
        {guide ? (
          <>
            <p>{guide.note}</p>
            <table className="w-full text-left tabular-nums">
              <caption className="lbl text-left pb-2">
                {subCategory === "Fragrances"
                  ? "Bottle size"
                  : "General size guide · India"}
              </caption>
              <thead>
                <tr>
                  <th scope="col" className="p-2">
                    Size
                  </th>
                  <th scope="col" className="p-2">
                    {guide.label}
                  </th>
                </tr>
              </thead>
              <tbody>
                {guide.rows.map(([size, value]) => (
                  <tr
                    key={size}
                    className={
                      size === selected
                        ? "bg-black text-white"
                        : "border-t border-black/10"
                    }
                  >
                    <th scope="row" className="p-2">
                      {size}
                    </th>
                    <td className="p-2">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        ) : (
          <p>{product.sizes.join(" · ")}</p>
        )}
        {!measurements && (
          <Link className="inline-block underline" to="/contact">
            Ask for exact dimensions
          </Link>
        )}
      </Panel>
      <Panel title="Composition, care & origin">
        <p>
          <strong>Composition</strong>
          <br />
          {composition ||
            (subCategory === "Fragrances"
              ? "See the ingredient list on the packaging."
              : "See the product label for the full material breakdown.")}
        </p>
        <p>
          <strong>Care</strong>
          <br />
          {care ||
            careByType[subCategory] ||
            "Follow the washing, drying and ironing instructions on the care label."}
        </p>
        <p>
          <strong>Country of origin</strong>
          <br />
          {origin ||
            "Check the label or packaging, or contact us before ordering."}
        </p>
      </Panel>
      <Panel title="Shipping, exchanges and returns">
        <p>
          Shipping is {currency}
          {delivery_fee} per order. Track your order in{" "}
          <Link className="underline" to="/orders">
            My orders
          </Link>
          .
        </p>
        <p>
          We offer free returns within seven days. To request a return or
          exchange,{" "}
          <Link to="/contact" className="underline">
            contact customer care
          </Link>{" "}
          with your order number and the item name.
        </p>
      </Panel>
      <p className="text-xs text-stone-600 py-3">
        {category} · {subCategory} · {product._id.slice(-10).toUpperCase()}
      </p>
    </section>
  );
}
