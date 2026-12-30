import WishButton from "../components/WishButton";
import Reviews from "../components/Reviews";
import { useContext, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ShopContext } from "../context/ShopContext";
import ProductItem from "../components/ProductItem";
import { thumbnail } from "../utils/thumbnail";
import { isFitPhoto, productPhoto } from "../utils/gallery";
import ProductInfo from "../components/ProductInfo";
export default function Product() {
  const { productId } = useParams();
  const { products, catalogReady } = useContext(ShopContext);
  const product = products.find((p) => p._id === productId);
  return product ? (
    <Details
      key={productId + product.image.join("|") + product.sizes.join("|")}
      product={product}
    />
  ) : (
    <p>
      {catalogReady ? "This item is unavailable." : "Looking for this item…"}{" "}
      <Link className="underline" to="/collection">
        Back to collection
      </Link>
    </p>
  );
}
function Details({ product: p }) {
  const { currency, addToCart, products } = useContext(ShopContext);
  const [missingSize, setMissingSize] = useState(false);
  const [size, setSize] = useState(p.sizes.length === 1 ? p.sizes[0] : "");
  const [photo, setPhoto] = useState(p.image[0]);
  const related = products
    .filter(
      (q) =>
        q._id !== p._id &&
        q.category === p.category &&
        q.subCategory === p.subCategory,
    )
    .slice(0, 4);
  return (
    <>
      <div className="grid md:grid-cols-2 gap-10 lg:gap-20">
        <div className="flex min-w-0 flex-col-reverse md:flex-row gap-3 items-start">
          {p.image.length > 1 && (
            <div className="flex md:flex-col shrink-0 gap-2 max-w-full">
              {p.image.map((src, i) => (
                <button
                  key={src}
                  aria-pressed={src === photo}
                  className="w-16 bg-black/5 aria-pressed:ring-1 ring-black ring-offset-1"
                  onClick={() => setPhoto(src)}
                >
                  <img
                    width="64"
                    height="96"
                    className="aspect-[2/3] object-contain"
                    loading="eager"
                    fetchPriority="high"
                    src={thumbnail(src)}
                    onError={({ currentTarget }) => {
                      if (currentTarget.getAttribute("src") !== src)
                        currentTarget.src = src;
                    }}
                    alt={`View ${i + 1}${isFitPhoto(src) ? " · Fit reference" : ""}`}
                  />
                </button>
              ))}
            </div>
          )}
          <figure className="min-w-0 w-full">
            <img
              fetchPriority="high"
              width="800"
              height="1200"
              className="w-full max-h-[82vh] object-contain"
              alt={p.name}
              src={photo}
            />
            {isFitPhoto(photo) && (
              <figcaption className="flex flex-wrap justify-between gap-2 mt-2 text-xs text-stone-700">
                <span>Fit reference · Same style in a different shade</span>
                <button
                  className="underline"
                  onClick={() => setPhoto(productPhoto(p.image))}
                >
                  See exact colour
                </button>
              </figcaption>
            )}
          </figure>
        </div>
        <div className="max-w-xl md:pt-8">
          <Link
            className="lbl"
            to={"/collection?department=" + encodeURIComponent(p.category)}
          >
            {p.category} / {p.subCategory}
          </Link>
          <h1 className="text-3xl lg:text-4xl font-bold mt-5">{p.name}</h1>
          <p className="my-4 text-xl">
            {currency}
            {p.price.toLocaleString("en-IN")}
          </p>
          <p className="text-stone-700 mb-6">{p.description}</p>
          <fieldset>
            <legend className="lbl">Select size</legend>
            <div className="flex flex-wrap gap-2 my-4">
              {p.sizes.map((s) => (
                <button
                  key={s}
                  aria-pressed={s === size}
                  className={
                    "border border-stone-400 px-4 py-2 " +
                    (s === size ? "bg-black text-white" : "")
                  }
                  onClick={() => setSize(s)}
                >
                  {s}
                </button>
              ))}
            </div>
            {missingSize && !size && (
              <p role="status" className="mb-3 text-red-800">
                Choose a size first.
              </p>
            )}
          </fieldset>
          <button
            className="btn w-full"
            onClick={() => {
              addToCart(p._id, size);
              setMissingSize(!size);
            }}
          >
            <span>Add to bag</span>
          </button>
          <WishButton id={p._id} />
          <ProductInfo product={p} selected={size} />
          <Reviews productId={p._id} />
        </div>
      </div>
      {related.length > 0 && (
        <section className="my-12">
          <h2 className="text-2xl font-bold mb-5">You may also like</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {related.map((q) => (
              <ProductItem key={q._id} id={q._id} {...q} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
