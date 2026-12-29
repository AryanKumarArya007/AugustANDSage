import { useContext } from "react";
import { useLocation } from "react-router-dom";
import { ShopContext } from "../context/ShopContext";
import { assets } from "../assets/assets";
export default function SearchBar() {
  const { search, setSearch, showSearch, setShowSearch } =
    useContext(ShopContext);
  const { pathname } = useLocation();
  if (!showSearch || pathname !== "/collection") return null;
  function close() {
    setShowSearch(false);
    setSearch("");
  }
  return (
    <div className="store-search" role="search">
      <img src={assets.search_icon} alt="" />
      <input
        autoFocus
        aria-label="Search collection"
        placeholder="Search the collection"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape") close();
        }}
      />
      <button aria-label="Close search" onClick={close}>
        ×
      </button>
    </div>
  );
}
