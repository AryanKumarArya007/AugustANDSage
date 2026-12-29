import { useContext, useState } from "react";
import { useLocation } from "react-router-dom";
import { ShopContext } from "../context/ShopContext";
export default function WishButton({ id, compact }) {
  const { profile, saveAccount, token, navigate } = useContext(ShopContext);
  const [busy, setBusy] = useState(false);
  const location = useLocation();
  const saved = profile?.wishlist?.includes(id) || false;
  const label = saved ? "Remove from wishlist" : "Add to wishlist";
  async function toggle() {
    if (!token)
      return navigate("/login", {
        state: { from: location.pathname + location.search },
      });
    setBusy(true);
    await saveAccount("wishlist", { productId: id, saved: !saved });
    setBusy(false);
  }
  return (
    <button
      disabled={busy}
      aria-label={label}
      aria-pressed={saved}
      className={
        compact
          ? "absolute top-2 right-2 rounded-full bg-white/90 w-9 h-9 text-xl"
          : "mt-4 block text-sm"
      }
      onClick={toggle}
    >
      {saved ? "♥" : "♡"} {!compact && label}
    </button>
  );
}
