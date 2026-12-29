import { Link } from "react-router-dom";
import { useContext } from "react";
import { ShopContext } from "../context/ShopContext";
export default function Navbar() {
  const {
    getCartCount,
    navigate,
    setShowSearch,
    token,
    setToken,
    setCartItems,
  } = useContext(ShopContext);
  return (
    <>
      <div className="ann" aria-hidden="true">
        <div className="row">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="tk">
              August &amp; Sage<i>✳</i>Autumn collection 2026<i>✳</i>New
              arrivals online<i>✳</i>
            </div>
          ))}
        </div>
      </div>
      <nav>
        <div className="wrap bar">
          <ul>
            {["All", "Men", "Women", "Kids", "Accessories"].map((d) => (
              <li key={d}>
                <Link
                  to={"/collection" + (d === "All" ? "" : "?department=" + d)}
                >
                  {d}
                </Link>
              </li>
            ))}
          </ul>
          <Link className="mk" to="/">
            AUGUST &amp; SAGE
          </Link>
          <div className="util">
            <button
              className="uppercase"
              onClick={() => {
                setShowSearch(true);
                navigate("/collection");
              }}
            >
              Search
            </button>
            <Link to={token ? "/orders" : "/login"}>
              {token ? "Orders" : "Sign in"}
            </Link>
            {token && (
              <button
                onClick={() => {
                  setToken("");
                  localStorage.removeItem("token");
                  setCartItems({});
                  navigate("/");
                }}
              >
                Exit
              </button>
            )}
            <Link to="/cart">Bag ({getCartCount()})</Link>
          </div>
        </div>
      </nav>
    </>
  );
}
