import { useCallback, useContext, useEffect, useState } from "react";
import axios from "axios";
import { ShopContext } from "../context/ShopContext";
import ReturnItem from "../components/ReturnItem";
import { productPhoto } from "../utils/gallery";

function Order({ order, refresh }) {
  const { backendUrl, token, currency } = useContext(ShopContext);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const cancelled = order.status === "Cancelled";
  async function cancel() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const { data } = await axios.post(
        backendUrl + "/api/orders/cancel",
        { orderId: order._id },
        { headers: { token } },
      );
      if (!data.success) setError(data.message);
      setConfirm(false);
      await refresh();
    } catch {
      setError(
        "Could not confirm cancellation. Refresh the order before trying again.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <article className="border-t border-black/20 py-6 space-y-5">
      <div className="flex justify-between flex-wrap gap-3">
        <div>
          <p className="lbl">Order #{order._id.slice(-8)}</p>
          <p className="mt-2 text-sm">
            {new Date(order.date).toLocaleDateString("en-IN", {
              dateStyle: "medium",
            })}{" "}
            · {order.paymentMethod}
            {order.payment ? " · Paid" : ""} · {currency}
            {Number(order.amount).toLocaleString("en-IN")}
          </p>
        </div>
        <div className="text-sm">
          <strong>{order.status}</strong>
          {cancelled && (
            <p>
              By {order.cancelledBy === "admin" ? "the store" : "you"} ·{" "}
              {new Date(order.cancelledAt).toLocaleDateString("en-IN")}
            </p>
          )}
          {cancelled && order.payment && (
            <p>
              {order.refundRecordedAt ? "Refund recorded" : "Refund pending"}
            </p>
          )}
        </div>
      </div>
      {order.items.map((item, line) => (
        <div
          className="flex flex-col md:flex-row md:justify-between gap-4"
          key={line}
        >
          <div className="flex gap-5 items-center">
            <img
              className="w-16 sm:w-20"
              src={productPhoto(item.image)}
              alt=""
            />
            <div>
              <p className="font-semibold">{item.name}</p>
              <p className="text-sm mt-1">
                {currency}
                {Number(item.price).toLocaleString("en-IN")} · Qty{" "}
                {item.quantity} · Size {item.size}
              </p>
            </div>
          </div>
          {order.status === "Delivered" && (
            <div className="md:w-2/5 text-sm">
              <ReturnItem
                refresh={refresh}
                item={{
                  ...item,
                  line,
                  orderId: order._id,
                  returnUntil: order.returnUntil,
                  returnStatus: order.returns?.find((r) => r.line === line)
                    ?.status,
                  status: order.status,
                }}
              />
            </div>
          )}
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-5 text-sm">
        {order.canCancel &&
          (confirm ? (
            <>
              <strong>
                Cancel this entire order?
                {order.payment
                  ? " The store will need to process your refund."
                  : ""}
              </strong>
              <button className="btn" disabled={busy} onClick={cancel}>
                <span>{busy ? "Cancelling…" : "Confirm cancellation"}</span>
              </button>
              <button disabled={busy} onClick={() => setConfirm(false)}>
                Keep order
              </button>
            </>
          ) : (
            <button
              className="underline underline-offset-4"
              onClick={() => setConfirm(true)}
            >
              Cancel order
            </button>
          ))}
        {!confirm && (
          <button
            className="ml-auto underline underline-offset-4"
            onClick={refresh}
          >
            {cancelled ? "Refresh status" : "Track order"}
          </button>
        )}
      </div>
      {error && (
        <p role="status" className="text-red-800">
          {error}
        </p>
      )}
    </article>
  );
}

export default function Orders() {
  const { backendUrl, token, retryBag } = useContext(ShopContext);
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState(false);
  const refresh = useCallback(async () => {
    if (!token) return;
    setError(false);
    try {
      const { data } = await axios.post(
        backendUrl + "/api/orders/userorders",
        {},
        { headers: { token } },
      );
      if (data.success) {
        setOrders(data.orders.reverse());
        if (data.recovered) retryBag();
      } else setError(true);
    } catch {
      setError(true);
    }
  }, [backendUrl, token, retryBag]);
  useEffect(() => {
    refresh();
  }, [refresh]);
  return (
    <>
      <h2 className="text-2xl font-bold mb-6">My orders</h2>
      {error ? (
        <button onClick={refresh}>Could not load orders. Try again</button>
      ) : !orders ? (
        "Loading orders…"
      ) : !orders.length ? (
        "You haven’t placed any orders yet."
      ) : (
        orders.map((order) => (
          <Order key={order._id} order={order} refresh={refresh} />
        ))
      )}
    </>
  );
}
