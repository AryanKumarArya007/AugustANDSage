import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { loadProducts, post, photo } from "../api";
import categories from "../categories.json";

export default function List({ token, samples }) {
  const [catalog, setCatalog] = useState(samples ? { items: samples } : null),
    [error, setError] = useState("");
  const [params, setParams] = useSearchParams(),
    [confirmId, confirm] = useState(null),
    [busy, setBusy] = useState(false);
  const dept = params.get("department") || "",
    search = params.get("q") || "",
    status = params.get("status") || "";
  function filter(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  }
  useEffect(() => {
    if (samples) return;
    let active = true;
    loadProducts(token)
      .then((data) => {
        if (active) setCatalog(data);
      })
      .catch((e) => setError(e.message));
    return () => {
      active = false;
    };
  }, [token, samples]);
  async function toggle(p) {
    if (samples) return;
    setBusy(true);
    setError("");
    try {
      await post("product/remove", token, { id: p._id, restore: p.archived });
      setCatalog({
        ...catalog,
        items: catalog.items.map((i) =>
          i._id === p._id ? { ...i, archived: !p.archived } : i,
        ),
      });
      confirm(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  function state(p) {
    return p.archived ? "Archived" : p.incomplete ? "Needs photos" : "Live";
  }
  const results = catalog?.items.filter(
    (p) =>
      (!dept || p.category === dept) &&
      (!status || state(p) === status) &&
      [p.name, p.subCategory, p._id].some((field) =>
        field?.toLowerCase().includes(search.trim().toLowerCase()),
      ),
  );
  return (
    <>
      <div className="heading">
        <h1>Products</h1>
        {!samples && (
          <Link className="btn" to="/add">
            + Add product
          </Link>
        )}
      </div>
      <div className="filters">
        <input
          type="search"
          aria-label="Search catalogue"
          placeholder="Search by name, category or code"
          value={search}
          onChange={(e) => filter("q", e.target.value)}
        />
        <select
          aria-label="Department"
          value={dept}
          onChange={(e) => filter("department", e.target.value)}
        >
          <option value="">All departments</option>
          {Object.keys(categories).map((d) => (
            <option key={d}>{d}</option>
          ))}
        </select>
        <select
          aria-label="Visibility"
          value={status}
          onChange={(e) => filter("status", e.target.value)}
        >
          <option value="">All products</option>
          <option>Live</option>
          <option>Needs photos</option>
          <option>Archived</option>
        </select>
      </div>
      {error && <p role="status">{error}</p>}
      {catalog?.partial && (
        <p role="status">
          Store catalogue unavailable. Only saved database products are shown.
        </p>
      )}
      {!catalog && !error && <p>Loading products…</p>}
      {results?.length === 0 && <p>No matching products.</p>}
      {results?.map((p) => (
        <article key={p._id} className="item">
          <img src={photo(p.image[0])} loading="lazy" alt="" />
          <div>
            <p className="label">
              {p.category} / {p.subCategory}
            </p>
            <Link
              className="font-semibold"
              to={(samples ? "/demo/products/" : "/edit/") + p._id}
            >
              {p.name}
            </Link>
            <p className="muted">
              {p.sizes.join(" · ")} {p.bestseller && " / Featured"}
            </p>
          </div>
          <div>
            <strong>₹{p.price.toLocaleString("en-IN")}</strong>
            <p className="muted">{state(p)}</p>
          </div>
          <div className="flex gap-4 flex-wrap">
            {samples ? (
              <Link to={"/demo/products/" + p._id}>View</Link>
            ) : confirmId === p._id ? (
              <>
                <button disabled={busy} onClick={() => toggle(p)}>
                  Confirm archive
                </button>
                <button onClick={() => confirm(null)}>Cancel</button>
              </>
            ) : (
              <>
                <Link to={"/edit/" + p._id}>Edit</Link>
                <button
                  disabled={busy}
                  onClick={() => (p.archived ? toggle(p) : confirm(p._id))}
                >
                  {p.archived ? "Restore" : "Archive"}
                </button>
              </>
            )}
          </div>
        </article>
      ))}
    </>
  );
}
