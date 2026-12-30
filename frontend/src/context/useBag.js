import { useCallback, useEffect, useRef, useState } from "react";
import axios from "axios";

const guestKey = "august.guestBag";

function readGuestBag() {
  try {
    return JSON.parse(sessionStorage.getItem(guestKey)) || {};
  } catch {
    return {};
  }
}

export default function useBag(backendUrl, token, setToken) {
  const [cartItems, setCartItems] = useState(() =>
    token ? {} : readGuestBag(),
  );
  const [cartError, setCartError] = useState("");
  const [pending, setPending] = useState(0);
  const session = useRef(0);
  const queue = useRef(Promise.resolve());

  const request = useCallback(
    async (auth, path, body) => {
      const { data } = await axios.post(
        backendUrl + "/api/cart/" + path,
        body,
        {
          headers: { token: auth },
        },
      );
      if (!data.success) throw new Error(data.message);
      return data.cartData;
    },
    [backendUrl],
  );

  const sync = useCallback(
    (path, body = {}) => {
      const current = session.current;
      setPending((n) => n + 1);
      queue.current = queue.current.then(async () => {
        try {
          const saved = await request(token, path, body);
          if (current === session.current) {
            setCartItems(saved);
            setCartError("");
          }
        } catch (error) {
          if (current === session.current)
            setCartError(error.message || "Could not sync your bag.");
        } finally {
          setPending((n) => n - 1);
        }
      });
      return queue.current;
    },
    [request, token],
  );

  useEffect(() => {
    session.current++;
    if (token) sync("get");
    else setCartItems(readGuestBag());
  }, [token, sync]);

  async function signIn(auth) {
    const items = Object.entries(cartItems).flatMap(([itemId, sizes]) =>
      Object.entries(sizes).map(([size, quantity]) => ({
        itemId,
        size,
        quantity,
      })),
    );
    // Merge only on a successful login, never on a refresh or a repeated effect.
    if (items.length) {
      await queue.current;
      const saved = await request(auth, "merge", { items });
      setCartItems(saved);
    }
    sessionStorage.removeItem(guestKey);
    localStorage.setItem("token", auth);
    setCartError("");
    setToken(auth);
  }

  const clearBag = useCallback(() => {
    session.current++;
    setCartItems({});
    setCartError("");
  }, []);

  function change(itemId, size, quantity) {
    if (
      !size ||
      (quantity !== undefined &&
        (!Number.isSafeInteger(quantity) || quantity < 0))
    )
      return;
    if (token)
      return sync(quantity === undefined ? "add" : "update", {
        itemId,
        size,
        quantity,
      });
    const next = readGuestBag();
    const sizes = (next[itemId] ??= {});
    sizes[size] = quantity ?? (sizes[size] || 0) + 1;
    if (!sizes[size]) delete sizes[size];
    if (!Object.keys(sizes).length) delete next[itemId];
    sessionStorage.setItem(guestKey, JSON.stringify(next));
    setCartItems(next);
  }

  const retryBag = useCallback(() => sync("get"), [sync]);
  return {
    cartItems,
    clearBag,
    signIn,
    cartError,
    cartBusy: pending > 0,
    retryBag,
    addToCart: change,
    updateQuantity: change,
  };
}
