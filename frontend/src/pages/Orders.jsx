import React, { useContext } from "react";
import { ShopContext } from "../context/ShopContext";
import Title from "../components/Title";
import ReturnItem from "../components/ReturnItem";
import { productPhoto } from "../utils/gallery";
import { useState } from "react";
import { useEffect } from "react";
import axios from "axios";

const Orders = () => {
  const { backendUrl, token, currency } = useContext(ShopContext);
  const [error, setError] = useState(false);
  const [orderData, setorderData] = useState(null);

  const loadOrderData = async () => {
    try {
      if (!token) {
        return null;
      }
      setError(false);
      const response = await axios.post(
        backendUrl + "/api/orders/userorders",
        {},
        { headers: { token } },
      );
      if (response.data.success) {
        const allOrdersItem = response.data.orders.flatMap((order) =>
          order.items.map((item, line) => ({
            ...item,
            line,
            orderId: order._id,
            status: order.status,
            paymentMethod: order.paymentMethod,
            date: order.date,
            returnUntil: order.returnUntil,
            returnStatus: order.returns?.find((entry) => entry.line === line)
              ?.status,
          })),
        );
        setorderData(allOrdersItem.reverse());
      } else setError(true);
    } catch (error) {
      setError(true);
    }
  };
  useEffect(() => {
    loadOrderData();
  }, [token]);

  return (
    <div className="border-t pt-16">
      <div className="text-2xl">
        <Title text1={"My"} text2={"orders"} />
      </div>

      <div>
        {error ? (
          <button onClick={loadOrderData}>
            Could not load orders. Try again
          </button>
        ) : !orderData ? (
          "Loading orders…"
        ) : !orderData.length ? (
          "You haven’t placed any orders yet."
        ) : (
          orderData.map((item) => (
            <div
              key={item.orderId + "-" + item.line}
              className="py-4 border-t border-b text-gray-700 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
            >
              <div className="flex items-start gap-6 text- p-1">
                <img
                  className="w-16 sm:w-20"
                  src={productPhoto(item.image)}
                  alt=""
                />
                <div>
                  <p className="sm:text-base font-medium">{item.name}</p>
                  <div className="flex items-center gap-3 mt-1 text-base text-gray-700">
                    <p>
                      {currency}
                      {item.price}
                    </p>
                    <p>Quantity:{item.quantity}</p>
                    <p>Size:{item.size}</p>
                  </div>
                  <p className="mt-1">
                    Date:
                    <span className="text-gray-400">
                      {new Date(item.date).toDateString()}
                    </span>
                  </p>
                  <p className="mt-1">
                    Payment:
                    <span className="text-gray-400">{item.paymentMethod}</span>
                  </p>
                </div>
              </div>

              <div className="md:w-2/5 shrink-0 space-y-3 text-sm">
                <div className="flex justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <p className="min-w-2 h-2 rounded-full bg-green-500"></p>
                    <p className="text-sm md:text-base">{item.status}</p>
                  </div>
                  <button
                    onClick={loadOrderData}
                    className="border px-4 py-2 text-sm font-medium rounded-sm "
                  >
                    Track Order
                  </button>
                </div>
                <ReturnItem item={item} refresh={loadOrderData} />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Orders;
