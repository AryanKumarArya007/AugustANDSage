import { useContext } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { ShopContext } from "../context/ShopContext";
import { toast } from "react-toastify";
export default function Account({ children }) {
  const {
    profile,
    saveAccount,
    token,
    setToken,
    setCartItems,
    accountError,
    navigate,
  } = useContext(ShopContext);
  const location = useLocation();
  if (!token)
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  function logout() {
    localStorage.removeItem("token");
    setToken("");
    setCartItems({});
    navigate("/");
  }
  async function submit(e) {
    e.preventDefault();
    if (
      await saveAccount(
        "profile",
        Object.fromEntries(new FormData(e.currentTarget)),
      )
    )
      toast.success("Profile updated");
  }
  return (
    <>
      <h1 className="font-bold text-4xl mb-8">My account</h1>
      <div className="flex flex-wrap gap-6 border-y border-black/20 py-5 mb-9 text-sm">
        <Link to="/account">Edit profile</Link>
        <Link to="/wishlist">Wishlist</Link>
        <Link to="/addresses">Saved addresses</Link>
        <Link to="/orders">My orders</Link>
        <button className="ml-auto underline" onClick={logout}>
          Sign out
        </button>
      </div>
      {children ||
        (!profile ? (
          <p>{accountError || "Loading profile…"}</p>
        ) : (
          <form onSubmit={submit} className="max-w-md grid gap-5">
            <h2 className="text-2xl font-semibold">Edit profile</h2>
            <label>
              Name
              <input
                className="block w-full p-3 mt-1"
                name="name"
                required
                maxLength={80}
                defaultValue={profile.name}
              />
            </label>
            <label>
              Email
              <input
                className="block w-full p-3 mt-1"
                name="email"
                type="email"
                required
                defaultValue={profile.email}
              />
            </label>
            <button className="btn">
              <span>Save changes</span>
            </button>
          </form>
        ))}
    </>
  );
}
