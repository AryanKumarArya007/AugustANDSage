import React, { useEffect, useState } from "react";
import axios from "axios";
import { backendUrl, currency } from "../App";
import { toast } from "react-toastify";
import { assets } from "../assets/assets";

const Orders = ({ token }) => {
  const [orders, setOrders] = useState([]);

  const fetchAllOrders = async () => {
    if (!token) return;

    try {
      const response = await axios.post(
        backendUrl + "/api/orders/list",
        {},
        { headers: { token } },
      );

      if (response.data.success) {
        setOrders(response.data.orders.reverse());
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const updateOrder = async (path, body) => {
    try {
      const response = await axios.post(
        backendUrl + "/api/orders/" + path,
        body,
        { headers: { token } },
      );
      if (response.data.success) {
        await fetchAllOrders();
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error("Failed to update status");
    }
  };

  useEffect(() => {
    fetchAllOrders();
  }, [token]);

  return (
    <div>
      <h3>Order Page</h3>
      <div>
        {orders.map((order, index) => (
          <div
            key={order._id}
            className="grid grid-cols sm:grid-cols-[0.5fr_2fr_1fr] lg:grid-cols-[0.5fr_2fr_1fr_1fr_1fr] gap-3 items-start border-2 border-gray-200 p-5 md:p-8 my-3 md:my-4 text-xs sm:text-sm text-gray-700"
          >
            <img className="w-12" src={assets.parcel_icon} alt="" />
            <div>
              <div>
                {order.items.map((item, index) => (
                  <p className="py-0.5" key={index}>
                    {item.name} x {item.quantity} <span>{item.size}</span>
                    {index !== order.items.length - 1 ? "," : ""}
                  </p>
                ))}
                {order.returns?.map((entry) => (
                  <div
                    key={entry.line}
                    className="my-3 border border-gray-400 p-3 space-y-2"
                  >
                    <strong>Return · {entry.status}</strong>
                    <p>
                      {order.items[entry.line]?.name} ·{" "}
                      {order.items[entry.line]?.size} ×{" "}
                      {order.items[entry.line]?.quantity}
                    </p>
                    <p>
                      {new Date(entry.requestedAt).toLocaleString()} · Tags and
                      condition confirmed
                    </p>
                    {entry.status === "Received" && (
                      <p>
                        Issue the refund separately before recording it here.
                      </p>
                    )}
                    {(
                      {
                        Requested: ["Approved", "Declined"],
                        Approved: ["Received", "Declined"],
                        Received: ["Refund recorded", "Declined"],
                      }[entry.status] || []
                    ).map((status) => (
                      <button
                        key={status}
                        className="border border-gray-500 p-2 mr-2"
                        onClick={() => {
                          if (
                            window.confirm(
                              "Set this return to “" + status + "”?",
                            )
                          )
                            updateOrder("returns/status", {
                              orderId: order._id,
                              line: entry.line,
                              from: entry.status,
                              status,
                            });
                        }}
                      >
                        {
                          {
                            Approved: "Approve",
                            Declined: "Decline",
                            Received: "Mark received",
                            "Refund recorded": "Record completed refund",
                          }[status]
                        }
                      </button>
                    ))}
                  </div>
                ))}
              </div>
              <p className="mt-3 mb-2 font-medium">
                {order.address.firstName + " " + order.address.lastName}
              </p>
              <div>
                <p>{order.address.street + ","}</p>
                <p>
                  {order.address.city +
                    ", " +
                    order.address.state +
                    ", " +
                    order.address.country +
                    ", " +
                    order.address.zipcode}
                </p>
              </div>
              <p>{order.address.phone}</p>
            </div>
            <div>
              <p className="text-sm sm:text-[15px]">
                Items: {order.items.length}
              </p>
              <p className="mt-3">Method: {order.paymentMethod}</p>
              <p>Payment: {order.payment ? "Done" : "Pending"}</p>
              <p>Date: {new Date(order.date).toLocaleDateString()}</p>
              {order.deliveredAt && (
                <p>Delivered {new Date(order.deliveredAt).toLocaleString()}</p>
              )}
              {order.status === "Delivered" && !order.deliveredAt && (
                <form
                  className="mt-3"
                  onSubmit={(event) => {
                    event.preventDefault();
                    const deliveredAt = new Date(
                      event.currentTarget.elements.delivered.value,
                    ).getTime();
                    if (
                      window.confirm(
                        "Confirm the original delivery time? This starts the seven-day return period.",
                      )
                    )
                      updateOrder("status", {
                        orderId: order._id,
                        status: "Delivered",
                        deliveredAt,
                      });
                  }}
                >
                  <label>
                    Actual delivery time (local)
                    <input
                      className="w-full border p-1"
                      name="delivered"
                      type="datetime-local"
                      required
                    />
                  </label>
                  <button className="border p-2 mt-1">
                    Save delivery time
                  </button>
                </form>
              )}
            </div>
            <p className="text-sm sm:text-[15px]">
              {currency}
              {order.amount}
            </p>
            <select
              disabled={order.status === "Delivered"}
              onChange={(event) => {
                const status = event.target.value;
                if (
                  status !== "Delivered" ||
                  window.confirm(
                    "Confirm delivery now and start the seven-day return window?",
                  )
                )
                  updateOrder("status", { orderId: order._id, status });
              }}
              value={
                order.status === "Order placed" ? "Order Placed" : order.status
              }
              className="p-2 font-semibold"
            >
              <option value="Order Placed">Order Placed</option>
              <option value="Packing">Packing</option>
              <option value="Shipped">Shipped</option>
              <option value="Out for delivery">Out for delivery</option>
              <option value="Delivered">Delivered</option>
            </select>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Orders;
