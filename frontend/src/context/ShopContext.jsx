import { section } from "../utils/category";
import { storefrontProducts } from "../utils/storefront";
import catalog from "../assets/catalog.json";
import { createContext, useEffect, useState } from "react";
import useBag from "./useBag";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export const ShopContext = createContext();

const ShopContextProvider = (props) => {
  const currency = "₹";
  const delivery_fee = 10;
  const backendUrl = import.meta.env.VITE_BACKEND_URL;
  const [search, setSearch] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const navigate = useNavigate();
  const [products, setProducts] = useState(catalog);
  const [token, setToken] = useState(() => localStorage.getItem("token") || "");

  const bag = useBag(backendUrl, token, setToken);
  const { cartItems } = bag;
  const getCartCount = () => {
    let totalCount = 0;

    for (const items in cartItems) {
      if (!products.some((p) => p._id === items)) continue;
      for (const item in cartItems[items]) {
        try {
          if (cartItems[items][item] > 0) {
            totalCount += cartItems[items][item];
          }
        } catch (error) {
          console.error(error);
        }
      }
    }
    return totalCount;
  };

  //------------------------------------------------------------------------

  const getCartAmount = () => {
    let totalAmount = 0;

    for (const items in cartItems) {
      let itemInfo = products.find((product) => product._id === items);
      for (const item in cartItems[items]) {
        try {
          if (cartItems[items][item] > 0 && itemInfo?.price) {
            totalAmount += itemInfo.price * cartItems[items][item];
          }
        } catch (error) {
          console.error(error);
        }
      }
    }
    return totalAmount;
  };

  //---------------------------------------------------------------------------

  const [storeError, setStoreError] = useState("");
  const getProductsData = async () => {
    try {
      const response = await axios.get(backendUrl + "/api/product/list");
      if (response.data.success) {
        const existing = response.data.products.map((p) => {
          const category = /^(kids|children|child)$/i.test(p.category)
            ? "Kids"
            : p.category;
          return { ...p, category, subCategory: section({ ...p, category }) };
        });
        setProducts([...storefrontProducts(existing), ...catalog]);
      } else {
        setStoreError(response.data.message);
      }
    } catch (error) {
      console.log(error);
      setStoreError(error.message);
    }
  };

  //--------------------------------------------------------------------------

  useEffect(() => {
    if (backendUrl) getProductsData();
  }, []);

  const [profile, setProfile] = useState(null);
  const [accountError, setAccountError] = useState("");
  async function saveAccount(action, payload = {}) {
    setStoreError("");
    try {
      const { data } = await axios.post(
        backendUrl + "/api/user/account",
        { action, ...payload },
        { headers: { token } },
      );
      if (!data.success) throw new Error(data.message);
      setProfile({ ...data.profile, token });
      return true;
    } catch (e) {
      setStoreError(e.message);
      return false;
    }
  }
  useEffect(() => {
    setAccountError("");
    setStoreError("");
    setProfile(null);
    if (!token) return;
    let active = true;
    axios
      .post(
        backendUrl + "/api/user/account",
        { action: "read" },
        { headers: { token } },
      )
      .then(({ data }) => {
        if (!active) return;
        if (!data.success) throw new Error(data.message);
        setProfile({ ...data.profile, token });
      })
      .catch((e) => {
        if (active) setAccountError(e.message);
      });
    return () => {
      active = false;
    };
  }, [token, backendUrl]);
  const value = {
    profile: profile?.token === token ? profile : null,
    saveAccount,
    accountError,
    products,
    currency,
    delivery_fee,
    search,
    showSearch,
    setSearch,
    setShowSearch,
    ...bag,
    storeError,
    setStoreError,
    getCartCount,
    getCartAmount,
    navigate,
    backendUrl,
    token,
    setToken,
  };

  //-------------------------------------------------------------------------

  return (
    <ShopContext.Provider value={value}>{props.children}</ShopContext.Provider>
  );
};

export default ShopContextProvider;
