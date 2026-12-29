import { useContext } from "react";
import { Link } from "react-router-dom";
import ProductItem from "../components/ProductItem";
import { ShopContext } from "../context/ShopContext";
export default function Wishlist() {
  const { products, profile, accountError } = useContext(ShopContext);
  if (!profile) return <p>{accountError || "Loading wishlist…"}</p>;
  const items = products.filter((p) => profile.wishlist?.includes(p._id));
  return (
    <>
      <h2 className="text-2xl font-bold mb-6">Wishlist</h2>
      {!items.length && (
        <p>
          Your wishlist is empty.{" "}
          <Link className="underline" to="/collection">
            Explore the collection
          </Link>
        </p>
      )}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {items.map((p) => (
          <ProductItem key={p._id} {...p} id={p._id} />
        ))}
      </div>
    </>
  );
}
