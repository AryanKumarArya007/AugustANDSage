import { Link, NavLink } from "react-router-dom";
import { useContext } from "react";
import { ShopContext } from "../context/ShopContext";
import { assets } from "../assets/assets";

export default function Navbar() {
  const { getCartCount, navigate, setShowSearch, setSearch } =
    useContext(ShopContext);
  const count = getCartCount();
  return (
    <nav className="store-nav" aria-label="Main">
      <div className="wrap bar">
        <ul>
          {["All", "Men", "Women", "Kids", "Accessories"].map((d) => (
            <li key={d}>
              <Link
                onClick={() => {
                  setSearch("");
                  setShowSearch(false);
                }}
                to={"/collection" + (d === "All" ? "" : "?department=" + d)}
              >
                {d}
              </Link>
            </li>
          ))}
        </ul>
        <Link className="brand-logo" to="/" aria-label="August & Sage home">
          <img src={assets.company_logo2} alt="August & Sage" />
        </Link>
        <div className="util">
          <NavLink to="/about">About</NavLink>
          <NavLink to="/contact">Contact</NavLink>
          <div className="tools">
            <button
              aria-label="Search"
              onClick={() => {
                setSearch("");
                setShowSearch(true);
                navigate("/collection");
              }}
            >
              <img src={assets.search_icon} alt="" />
            </button>
            <Link aria-label="Account" to="/account">
              <img src={assets.profile_icon1} alt="" />
            </Link>
            <Link aria-label="Wishlist" to="/wishlist">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                aria-hidden="true"
              >
                <path d="M12 21 3.5 12.4C-2 6 6-1 12 6c6-7 14 0 8.5 6.4Z" />
              </svg>
            </Link>
            <Link aria-label={"Bag (" + count + ")"} to="/cart">
              <img src={assets.cart_icon} alt="" />
              {count > 0 && <span>{count}</span>}
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
