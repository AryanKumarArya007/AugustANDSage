import Addresses from "./pages/Addresses";
import Wishlist from "./pages/Wishlist";
import Account from "./pages/Account";
import { ShopContext } from "./context/ShopContext";
import React, { useEffect, useContext } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import Home from "./pages/Home";
import About from "./pages/About";
import Cart from "./pages/Cart";
import Collection from "./pages/Collection";
import Contact from "./pages/Contact";
import Login from "./pages/Login";
import Orders from "./pages/Orders";
import PlaceOrder from "./pages/PlaceOrder";
import Product from "./pages/Product";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import SearchBar from "./components/SearchBar";
import Verify from "./pages/Verify";

const App = () => {
  const { storeError, setStoreError, cartError, retryBag } =
    useContext(ShopContext);
  const location = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname, location.search]);
  return (
    <>
      <Navbar />
      <SearchBar />
      <main className={location.pathname === "/" ? "" : "wrap"}>
        {storeError && (
          <p role="status" className="wrap py-3 text-red-800">
            {storeError}{" "}
            <button className="underline" onClick={() => setStoreError("")}>
              Dismiss
            </button>
          </p>
        )}
        {cartError && (
          <p role="status" className="wrap py-3 text-red-800">
            Bag sync failed. {cartError}{" "}
            <button className="underline" onClick={retryBag}>
              Reload bag
            </button>
          </p>
        )}
        <Routes>
          <Route
            path="/addresses"
            element={
              <Account>
                <Addresses />
              </Account>
            }
          />
          <Route
            path="/wishlist"
            element={
              <Account>
                <Wishlist />
              </Account>
            }
          />
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/collection" element={<Collection />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login />} />
          <Route path="/account" element={<Account />} />
          <Route
            path="/orders"
            element={
              <Account>
                <Orders />
              </Account>
            }
          />
          <Route path="/place-order" element={<PlaceOrder />} />
          <Route path="/product/:productId" element={<Product />} />
          <Route path="/verify" element={<Verify />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
};

export default App;
