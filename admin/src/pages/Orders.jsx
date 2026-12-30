import { useState, useEffect, useCallback } from "react";
import { post, photo } from "../api";

const stages = [
  "Order Placed",
  "Packing",
  "Shipped",
  "Out for delivery",
  "Delivered",
];
const actions = {
  Requested: ["Approved", "Declined"],
  Approved: ["Received", "Declined"],
  Received: ["Refund recorded", "Declined"],
};
const labels = {
  Approved: "Approve",
  Declined: "Decline",
  Received: "Mark received",
  "Refund recorded": "Record completed refund",
};
export default function Orders({ token, samples }) {
  const [orders, setOrders] = useState(samples || null),
    [filter, setFilter] = useState(""),
    [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const refresh = useCallback(async () => {
    const data = await post("orders/list", token);
    setOrders(data.orders.reverse());
  }, [token]);
  useEffect(() => {
    if (!samples) refresh().catch((e) => setError(e.message));
  }, [refresh, samples]);
  const visible = orders?.filter((o) => {
    const matches =
      !filter ||
      (filter === "Returns"
        ? o.returns?.length
        : o.status.toLowerCase() === filter.toLowerCase());
    return (
      matches &&
      [
        o._id,
        o.address.firstName,
        o.address.lastName,
        o.address.phone,
        ...o.items.map((p) => p.name),
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase().trim())
    );
  });
  return (
    <>
      <div className="heading">
        <h1>Orders & returns</h1>
      </div>
      <div className="filters">
        <input
          aria-label="Search orders"
          type="search"
          placeholder="Order, customer, phone or product"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          aria-label="Filter orders"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="">All orders</option>
          {[...stages, "Cancelled", "Returns"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      {error && <p role="status">{error}</p>}
      {!orders && !error && <p>Loading orders…</p>}
      {!visible?.length && orders && <p>No matching orders.</p>}
      {visible?.map((order) => (
        <Order
          readOnly={!!samples}
          key={order._id}
          order={order}
          token={token}
          refresh={refresh}
        />
      ))}
    </>
  );
}

function Order({ order: o, token, refresh, readOnly }) {
  const [pending, setPending] = useState(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const a = o.address;
  async function submit() {
    if (readOnly) return;
    setBusy(true);
    setError("");
    try {
      await post("orders/" + pending.path, token, {
        orderId: o._id,
        ...pending.body,
      });
      setPending(null);
      await refresh();
    } catch (e) {
      setError(e.message);
      setPending(null);
      await refresh().catch(() => {});
    } finally {
      setBusy(false);
    }
  }
  const cancelled = o.status === "Cancelled";
  const current = o.status === "Order placed" ? "Order Placed" : o.status;
  return (
    <article className="order">
      <div className="flex flex-wrap justify-between gap-3">
        <p className="label">
          #{o._id} · {new Date(o.date).toLocaleDateString("en-IN")}
        </p>
        <strong>
          ₹{Number(o.amount).toLocaleString("en-IN")} · {o.paymentMethod} ·{" "}
          {o.payment ? "Paid" : cancelled ? "Unpaid" : "Pending"}
        </strong>
      </div>
      <div className="grid lg:grid-cols-[2fr_1fr_1fr] gap-6 mt-5">
        <div className="space-y-3">
          {o.items.map((p, i) => (
            <div key={i} className="flex gap-3 items-center">
              {p.image?.[0] && (
                <img
                  className="w-12 aspect-[2/3] object-cover"
                  loading="lazy"
                  src={photo(p.image[0])}
                  alt=""
                />
              )}
              <div>
                <strong>{p.name}</strong>
                <p>
                  Size {p.size} · Qty {p.quantity}
                </p>
              </div>
            </div>
          ))}
        </div>
        <div>
          <strong>
            {a.firstName} {a.lastName}
          </strong>
          <p>
            {[a.street, a.city, a.state, a.zipcode, a.country]
              .filter(Boolean)
              .join(", ")}
          </p>
          <p>{a.phone}</p>
          <p>{a.email}</p>
        </div>
        <div>
          {readOnly ? (
            <div>
              <p className="label">Order status</p>
              <strong>{current}</strong>
            </div>
          ) : (
            <label>
              Order status
              <select
                disabled={busy || cancelled || current === "Delivered"}
                value={
                  pending?.path === "status" ? pending.body.status : current
                }
                onChange={(e) => {
                  const status = e.target.value;
                  setPending(
                    status === current
                      ? null
                      : {
                          path: "status",
                          body: { status },
                          title:
                            status === "Delivered"
                              ? "Confirm delivery now and start the seven-day return window?"
                              : "Change order to " + status + "?",
                        },
                  );
                }}
              >
                {cancelled && <option>Cancelled</option>}
                {stages.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
          )}
          {!readOnly && o.canCancel && !pending && (
            <button
              className="underline mt-3"
              disabled={busy}
              onClick={() =>
                setPending({
                  path: "admin/cancel",
                  body: {},
                  title:
                    "Cancel this entire order?" +
                    (o.payment ? " Process the refund separately." : ""),
                })
              }
            >
              Cancel order
            </button>
          )}
          {cancelled && (
            <>
              <p className="mt-2">
                Cancelled by {o.cancelledBy === "admin" ? "store" : "customer"}{" "}
                · {new Date(o.cancelledAt).toLocaleDateString("en-IN")}
              </p>
              {o.payment &&
                (o.refundRecordedAt ? (
                  <p>Refund recorded</p>
                ) : (
                  <>
                    <p>Refund pending. Issue the refund separately.</p>
                    {!readOnly && (
                      <button
                        disabled={busy}
                        className="underline"
                        onClick={() =>
                          setPending({
                            path: "admin/cancel/refund",
                            body: {},
                            title:
                              "Confirm the refund has already been issued?",
                          })
                        }
                      >
                        Record completed refund
                      </button>
                    )}
                  </>
                ))}
            </>
          )}
          {o.deliveredAt && (
            <p className="mt-2">
              Delivered {new Date(o.deliveredAt).toLocaleString("en-IN")}
            </p>
          )}
          {!readOnly && current === "Delivered" && !o.deliveredAt && (
            <form
              className="mt-3"
              onSubmit={(e) => {
                e.preventDefault();
                const deliveredAt = new Date(
                  e.currentTarget.elements.delivered.value,
                ).getTime();
                setPending({
                  path: "status",
                  body: { status: "Delivered", deliveredAt },
                  title:
                    "Start the return window at " +
                    new Date(deliveredAt).toLocaleString() +
                    "?",
                });
              }}
            >
              <label>
                Actual delivery time
                <input type="datetime-local" name="delivered" required />
              </label>
              <button className="underline">Set delivery time</button>
            </form>
          )}
        </div>
      </div>
      {o.returns?.map((r) => {
        const item = o.items[r.line];
        return (
          <div key={r.line} className="border-t border-black/20 mt-5 pt-4">
            <strong>Return · {r.status}</strong> · {item.name} · Size{" "}
            {item.size} × {item.quantity}
            <p className="muted">
              {new Date(r.requestedAt).toLocaleString("en-IN")}{" "}
              {r.conditionConfirmed && "· Condition confirmed"}
            </p>
            {!readOnly && r.status === "Received" && (
              <p>Issue the refund separately before recording it.</p>
            )}
            {!readOnly &&
              (actions[r.status] || []).map((status) => (
                <button
                  key={status}
                  className="underline mr-5 mt-2"
                  disabled={busy}
                  onClick={() =>
                    setPending({
                      path: "returns/status",
                      body: { line: r.line, from: r.status, status },
                      title:
                        labels[status] +
                        " · " +
                        item.name +
                        " (" +
                        item.size +
                        ")?",
                    })
                  }
                >
                  {labels[status]}
                </button>
              ))}
          </div>
        );
      })}
      {!readOnly && pending && (
        <div className="flex flex-wrap items-center gap-4 mt-5">
          <strong>{pending.title}</strong>
          <button className="btn" disabled={busy} onClick={submit}>
            Confirm
          </button>
          <button disabled={busy} onClick={() => setPending(null)}>
            Go back
          </button>
        </div>
      )}
      {error && <p role="status">{error}</p>}
    </article>
  );
}
