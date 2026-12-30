import { useContext, useEffect, useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { ShopContext } from "../context/ShopContext";
import axios from "axios";

export default function Verify() {
  const { navigate, token, retryBag, backendUrl } = useContext(ShopContext);
  const [params] = useSearchParams();
  const orderId = params.get("orderId");
  const cancelled = params.get("success") === "false";
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!token || !orderId || cancelled) return;
    let active = true;
    async function confirm() {
      try {
        const { data } = await axios.post(
          backendUrl + "/api/orders/verifyStripe",
          { orderId, success: "true" },
          { headers: { token } },
        );
        if (!active) return;
        if (!data.success) return setFailed(true);
        await retryBag();
        if (active) navigate("/orders", { replace: true });
      } catch {
        if (active) setFailed(true);
      }
    }
    confirm();
    return () => {
      active = false;
    };
  }, [token, backendUrl, orderId, cancelled, retryBag, navigate, attempt]);
  if (!orderId || cancelled) return <Navigate replace to="/cart" />;
  if (!token)
    return (
      <Navigate
        replace
        to="/login"
        state={{ from: "/verify?orderId=" + encodeURIComponent(orderId) }}
      />
    );
  return (
    <section className="py-16 text-center space-y-4">
      {failed ? (
        <>
          <p role="status">
            Payment not confirmed yet. Check{" "}
            <Link className="underline" to="/orders">
              My Orders
            </Link>{" "}
            before paying again.
          </p>
          <button
            className="underline"
            onClick={() => {
              setFailed(false);
              setAttempt((n) => n + 1);
            }}
          >
            Check payment again
          </button>
        </>
      ) : (
        <p role="status">Confirming your payment…</p>
      )}
    </section>
  );
}
