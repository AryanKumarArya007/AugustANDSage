import { useContext } from "react";
import { Link } from "react-router-dom";
import { ShopContext } from "../context/ShopContext";
import CartTotal from "../components/CartTotal";
import { productPhoto } from "../utils/gallery";

export default function Cart() {
  const {
    products,
    currency,
    cartItems,
    cartBusy,
    catalogReady,
    cartError,
    updateQuantity,
    navigate,
  } = useContext(ShopContext);
  const lines = products.flatMap((product) =>
    Object.entries(cartItems[product._id] || {})
      .filter(([, q]) => q > 0)
      .map(([size, quantity]) => ({ product, size, quantity })),
  );
  return (
    <>
      <h1 className="font-bold text-4xl mb-8">Your bag</h1>
      {!lines.length &&
        !cartError &&
        (cartBusy || !catalogReady ? (
          <p>Loading your bag…</p>
        ) : (
          <p>
            Your bag is empty.{" "}
            <Link className="underline" to="/collection">
              Explore the collection
            </Link>
          </p>
        ))}
      {lines.map(({ product: p, size, quantity }) => (
        <article
          key={p._id + ":" + size}
          className="border-t border-black/20 flex gap-4 sm:gap-6 items-center py-5"
        >
          <Link to={"/product/" + p._id}>
            <img
              className="w-16 sm:w-24 aspect-[2/3] object-cover"
              src={productPhoto(p.image)}
              alt={p.name}
            />
          </Link>
          <div className="flex-1">
            <Link to={"/product/" + p._id} className="font-semibold">
              {p.name}
            </Link>
            <p className="text-sm my-1">Size {size}</p>
            <p>
              {currency}
              {(p.price * quantity).toLocaleString("en-IN")}
            </p>
          </div>
          <div className="text-right">
            <div className="border border-black/30 flex items-center">
              <button
                aria-label="Decrease quantity"
                className="p-2"
                disabled={cartBusy || quantity <= 1}
                onClick={() => updateQuantity(p._id, size, quantity - 1)}
              >
                −
              </button>
              <span className="px-2" aria-live="polite">
                {quantity}
              </span>
              <button
                aria-label="Increase quantity"
                className="p-2"
                disabled={cartBusy}
                onClick={() => updateQuantity(p._id, size, quantity + 1)}
              >
                +
              </button>
            </div>
            <button
              className="underline mt-2 text-sm"
              disabled={cartBusy}
              onClick={() => updateQuantity(p._id, size, 0)}
            >
              Remove
            </button>
          </div>
        </article>
      ))}
      {!!lines.length && (
        <div className="border-t border-black/20 pt-8">
          <div className="ml-auto max-w-md">
            <CartTotal />
            <button
              className="btn w-full my-6"
              disabled={cartBusy || !!cartError || !catalogReady}
              onClick={() => navigate("/place-order")}
            >
              <span>Proceed to checkout</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
