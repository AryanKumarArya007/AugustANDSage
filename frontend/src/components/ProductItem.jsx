import WishButton from "../components/WishButton"
import { useContext } from "react";
import { Link } from "react-router-dom";
import { ShopContext } from "../context/ShopContext";
export default function ProductItem({ id, image, name, price, brand }) {
  const { currency } = useContext(ShopContext);
  return (
    <article className="relative">
      <Link className="block group" to={"/product/" + id}>
        <div className="overflow-hidden bg-black/5">
          <img
            loading="lazy"
            width="800"
            height="1200"
            className="aspect-[2/3] object-cover w-full group-hover:scale-105 transition duration-500"
            src={image[0]}
            alt={name}
          />
        </div>
        <div className="lbl mt-4 text-stone-600">
          {brand || "August & Sage"}
        </div>
        <h3 className="text-sm mt-2">{name}</h3>
        <p className="text-sm font-semibold">
          {currency}
          {price.toLocaleString("en-IN")}
        </p>
      </Link>
    <WishButton id={id} compact/></article>
  );
}
