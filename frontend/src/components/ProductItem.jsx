import WishButton from "../components/WishButton"
import { useContext } from "react";
import { Link } from "react-router-dom";
import { ShopContext } from "../context/ShopContext";
import { isFitPhoto } from "../utils/gallery";
export default function ProductItem({ id, image, name, price }) {
  const { currency } = useContext(ShopContext);
  return (
    <article className="relative">
      <Link className="block group" to={"/product/" + id}>
        <div className="relative overflow-hidden bg-black/5">
          <img
            loading="lazy"
            width="800"
            height="1200"
            className="aspect-[2/3] object-cover w-full group-hover:scale-105 transition duration-500"
            src={image[0]}
            alt={name}
          />
          {isFitPhoto(image[0]) && (
            <span className="absolute bottom-2 left-2 bg-white/90 px-2 py-1 text-[10px] uppercase tracking-wider">
              Fit reference
            </span>
          )}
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
