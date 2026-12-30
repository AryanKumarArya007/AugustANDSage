import { useContext, useState } from "react";
import axios from "axios";
import { ShopContext } from "../context/ShopContext";

export default function ReturnItem({ item, refresh }) {
  const { backendUrl, token } = useContext(ShopContext);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  if (item.returnStatus || sent)
    return (
      <p role="status" className="font-medium">
        Return · {item.returnStatus || "Requested"}
      </p>
    );
  if (item.status !== "Delivered") return null;
  if (!item.returnUntil)
    return <p>Return window pending delivery date confirmation.</p>;
  if (Date.now() > item.returnUntil)
    return <p>Seven-day return window closed.</p>;

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const checked = new FormData(event.currentTarget).has("confirmed");
    setBusy(true);
    setError("");
    try {
      const { data } = await axios.post(
        backendUrl + "/api/orders/returns",
        {
          orderId: item.orderId,
          line: item.line,
          conditionConfirmed: checked,
        },
        { headers: { token } },
      );
      if (!data.success) return setError(data.message);
      setSent(true);
      await refresh();
    } catch {
      setError(
        "Could not confirm your request. Refresh the order before trying again.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <details className="border-t border-black/15 pt-3">
      <summary className="cursor-pointer font-medium underline underline-offset-4">
        Return item
      </summary>
      <form onSubmit={submit} className="space-y-3 pt-3">
        <p>
          Free return until{" "}
          {new Date(item.returnUntil).toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short",
            timeZone: "Asia/Kolkata",
          })}{" "}
          IST.
        </p>
        {item.quantity > 1 && (
          <p>This return includes all {item.quantity} units of this size.</p>
        )}
        <label className="flex items-start gap-2">
          <input
            type="checkbox"
            required
            name="confirmed"
            className="mt-1 accent-black"
          />
          I confirm the item is unworn, unwashed and in its original condition
          with all tags attached.
        </label>
        <button
          disabled={busy}
          className="bg-black text-white px-5 py-3 disabled:opacity-60"
        >
          {busy ? "Sending…" : "Request return"}
        </button>
        {error && <p role="alert">{error}</p>}
      </form>
    </details>
  );
}
