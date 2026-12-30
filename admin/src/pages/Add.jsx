import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import categories from "../categories.json";
import { loadProducts, photo, post } from "../api";

export default function Add({ token }) {
  const { id } = useParams();
  const [product, setProduct] = useState(null),
    [error, setError] = useState("");
  useEffect(() => {
    if (!id) return;
    let active = true;
    loadProducts(token)
      .then(({ items }) => {
        const match = items.find((p) => p._id === id);
        if (!match) throw new Error("This product could not be loaded.");
        if (active) setProduct(match);
      })
      .catch((e) => setError(e.message));
    return () => {
      active = false;
    };
  }, [id, token]);
  if (id && !product) return <p>{error || "Loading product…"}</p>;
  return (
    <Editor
      token={token}
      product={product || { category: "Men", sizes: [], image: [] }}
    />
  );
}

function PhotoSlot({ src, onChange, index, readOnly }) {
  const [preview, setPreview] = useState("");
  useEffect(() => {
    if (!(src instanceof File)) {
      setPreview(photo(src));
      return;
    }
    const url = URL.createObjectURL(src);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [src]);
  return (
    <div>
      <label className="photo">
        {preview ? (
          <img src={preview} alt={"Product view " + (index + 1)} />
        ) : (
          <span>+ Photo {index + 1}</span>
        )}
        {!readOnly && (
          <input
            aria-label={"Photo " + (index + 1)}
            type="file"
            accept="image/jpeg,image/webp,image/png,image/avif"
            onChange={(e) => {
              if (e.target.files[0]) onChange(e.target.files[0]);
              e.target.value = "";
            }}
          />
        )}
      </label>
      {!readOnly && src && (
        <button
          type="button"
          className="mt-2 text-xs"
          onClick={() => onChange(null)}
        >
          Remove
        </button>
      )}
    </div>
  );
}

export function Editor({ product: p, token, readOnly = false }) {
  const Container = readOnly ? "div" : "form";
  const navigate = useNavigate();
  const [department, setDept] = useState(p.category);
  const [type, setType] = useState(p.subCategory || categories[p.category][0]);
  const [options, setOptions] = useState(p.sizes.join(", "));
  const [chart, setChart] = useState(
    Object.fromEntries((p.sizeChart || []).map((r) => [r.size, r.value])),
  );
  const sizes = [
    ...new Set(
      options
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    ),
  ];
  const [photos, setPhotos] = useState(p.image);
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const apparel = department !== "Accessories" && type !== "Sneakers";
  async function submit(e) {
    e.preventDefault();
    if (readOnly) return;
    const files = photos.filter((x) => x instanceof File);
    if (files.reduce((sum, f) => sum + f.size, 0) > 4 * 1024 * 1024)
      return setError("Keep new photos under 4 MB in total.");
    if (photos.filter(Boolean).length < (apparel ? 3 : 1))
      return setError(
        apparel ? "Add at least three on-model photos." : "Add a photo.",
      );
    if (!sizes.length) return setError("Enter a size or One size.");
    const rows = sizes
      .map((size) => ({ size, value: chart[size]?.trim() }))
      .filter((r) => r.value);
    if (rows.length && rows.length !== sizes.length)
      return setError("Complete every measurement or leave all rows blank.");
    const body = new FormData(e.currentTarget);
    if (p._id) body.set("id", p._id);
    body.set("sizes", JSON.stringify(sizes));
    body.set("sizeChart", JSON.stringify(rows));
    body.set(
      "keep",
      JSON.stringify(
        photos.map((src) => (typeof src === "string" ? src : null)),
      ),
    );
    photos.forEach((file, i) => {
      if (file instanceof File) body.set("image" + (i + 1), file);
    });
    setBusy(true);
    setError("");
    try {
      await post("product/add", token, body);
      navigate("/list");
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }
  return (
    <>
      <div className="heading">
        <h1>
          {readOnly
            ? "Product preview"
            : p._id
              ? "Edit product"
              : "Add product"}
        </h1>
        {readOnly ? (
          <Link to="/demo">Back to products</Link>
        ) : (
          <Link to="/list">Cancel</Link>
        )}
      </div>
      <Container onSubmit={readOnly ? undefined : submit} className="editor">
        <fieldset disabled={readOnly}>
          <legend>Listing</legend>
          <label>
            Product name
            <input required name="name" defaultValue={p.name} />
          </label>
          <label>
            Product description
            <textarea
              rows="3"
              name="description"
              required
              defaultValue={p.description}
            />
          </label>
          <div className="grid sm:grid-cols-2 gap-4">
            <label>
              Department
              <select
                name="category"
                value={department}
                onChange={(e) => {
                  setDept(e.target.value);
                  setType(categories[e.target.value][0]);
                }}
              >
                {Object.keys(categories).map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </label>
            <label>
              Category
              <select
                name="subCategory"
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                {[...new Set([...categories[department], type])].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
          </div>
          <label>
            Price in rupees
            <input
              type="number"
              min="800"
              max="3000"
              name="price"
              required
              defaultValue={p.price}
            />
          </label>
          <label>
            <input
              type="checkbox"
              name="bestseller"
              value="true"
              defaultChecked={p.bestseller}
            />{" "}
            Feature as a bestseller
          </label>
        </fieldset>
        <fieldset disabled={readOnly}>
          <legend>Gallery</legend>
          <p className="muted">
            {apparel
              ? "Use 3–4 real photos of the garment on a model from different angles."
              : "Use 1–4 product photos."}{" "}
            The first image is the cover.{" "}
            {!readOnly && "Select a photo to replace it."}
          </p>
          <div className="grid grid-cols-2 gap-4">
            {[0, 1, 2, 3].map((i) => (
              <PhotoSlot
                key={i}
                index={i}
                src={photos[i]}
                readOnly={readOnly}
                onChange={(src) => {
                  const next = photos.slice();
                  next[i] = src;
                  setPhotos(next);
                }}
              />
            ))}
          </div>
        </fieldset>
        <fieldset disabled={readOnly}>
          <legend>Size & fit</legend>
          <label>
            Sizes, separated by commas
            <input
              required
              placeholder="S, M, L or One size"
              value={options}
              onChange={(e) => setOptions(e.target.value)}
            />
          </label>
          <label>
            Measurement notes
            <textarea
              name="measurements"
              defaultValue={p.measurements}
              placeholder="Fit, length or dimensions with units"
            />
          </label>
          {!!sizes.length && (
            <p className="muted">
              Enter garment measurements with units for each size, or leave all
              blank to use the general size guide where available.
            </p>
          )}
          {sizes.map((size) => (
            <label key={size}>
              {size}
              <input
                placeholder="Chest 96 cm, length 68 cm"
                value={Object.hasOwn(chart, size) ? chart[size] : ""}
                onChange={(e) => setChart({ ...chart, [size]: e.target.value })}
              />
            </label>
          ))}
        </fieldset>
        <fieldset disabled={readOnly}>
          <legend>Materials & delivery</legend>
          <label>
            Composition
            <input
              name="composition"
              defaultValue={p.composition}
              placeholder="Fabric or fibre percentages"
            />
          </label>
          <label>
            Care instructions
            <textarea
              name="care"
              defaultValue={p.care}
              placeholder="Washing, drying and ironing"
            />
          </label>
          <label>
            Country of origin
            <input
              name="origin"
              defaultValue={p.origin}
              placeholder="Country of manufacture"
            />
          </label>
          <label>
            Additional shipping information
            <textarea
              name="shippingNote"
              defaultValue={p.shippingNote}
              placeholder="Dispatch or handling details"
            />
          </label>
          <p className="muted">
            The standard shipping fee and return policy apply automatically.
          </p>
        </fieldset>
        {!readOnly && (
          <div className="col-span-full flex flex-wrap justify-end items-center gap-5">
            {error && <p role="status">{error}</p>}
            {p.archived && <p>Archived until restored in Products.</p>}
            <button className="btn" disabled={busy}>
              {busy ? "Saving…" : p._id ? "Save changes" : "Publish product"}
            </button>
          </div>
        )}
      </Container>
    </>
  );
}
