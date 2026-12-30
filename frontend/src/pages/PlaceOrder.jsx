import { Navigate } from "react-router-dom";
import React, { useContext, useState } from "react";
import Title from "../components/Title";
import CartTotal from "../components/CartTotal";
import { assets } from "../assets/assets";
import { ShopContext } from "../context/ShopContext";
import axios from "axios";

const PlaceOrder = () => {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [method, setMethod] = useState("cod");
  const {
    profile,
    navigate,
    backendUrl,
    token,
    cartItems,
    cartBusy,
    catalogReady,
    cartError,
    retryBag,
    getCartAmount,
    delivery_fee,
    products,
  } = useContext(ShopContext);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    street: "",
    city: "",
    state: "",
    zipcode: "",
    country: "",
    phone: "",
  });

  const onChangeHandler = (event) => {
    const name = event.target.name;
    const value = event.target.value;

    setFormData((data) => ({ ...data, [name]: value }));
  };

  const initPay = ({ order, key }) =>
    new Promise((resolve, reject) => {
      let confirming = false;
      const rzp = new window.Razorpay({
        key,
        amount: order.amount,
        currency: order.currency,
        name: "August & Sage",
        description: "Order payment",
        order_id: order.id,
        prefill: {
          name: formData.firstName + " " + formData.lastName,
          email: formData.email,
          contact: formData.phone,
        },
        modal: {
          ondismiss: () => {
            if (!confirming) {
              setMessage("Checkout closed. Your bag is saved.");
              resolve();
            }
          },
        },
        handler: async (response) => {
          confirming = true;
          try {
            const { data } = await axios.post(
              backendUrl + "/api/orders/verifyRazorpay",
              response,
              { headers: { token } },
            );
            if (data.success) {
              await retryBag();
              navigate("/orders", { replace: true });
            } else
              setMessage(
                data.message || "Check My Orders before paying again.",
              );
            resolve();
          } catch {
            reject(
              new Error(
                "Could not confirm payment. Check My Orders before paying again.",
              ),
            );
          }
        },
      });
      rzp.open();
    });

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    if (busy || !catalogReady || cartBusy || cartError) return;
    if (method === "razorpay" && !window.Razorpay)
      return setMessage(
        "Razorpay could not load. Refresh or use another payment method.",
      );
    setBusy(true);

    try {
      setMessage("");
      let orderItems = [];

      for (const items in cartItems) {
        for (const item in cartItems[items]) {
          if (cartItems[items][item] > 0) {
            if (products.some((product) => product._id === items))
              orderItems.push({
                _id: items,
                size: item,
                quantity: cartItems[items][item],
              });
          }
        }
      }
      if (!orderItems.length) return setMessage("Your bag is empty");
      let orderData = {
        address: formData,
        items: orderItems,
        amount: getCartAmount() + delivery_fee,
      };

      switch (method) {
        //API Calls for COD
        case "cod": {
          const response = await axios.post(
            backendUrl + "/api/orders/place",
            orderData,
            { headers: { token } },
          );
          if (response.data.success) {
            await retryBag();
            navigate("/orders");
          } else {
            setMessage(response.data.message);
          }
          break;
        }

        case "stripe": {
          const responseStripe = await axios.post(
            backendUrl + "/api/orders/stripe",
            orderData,
            { headers: { token } },
          );
          if (responseStripe.data.success) {
            const { session_url } = responseStripe.data;
            window.location.replace(session_url);
          } else {
            setMessage(responseStripe.data.message);
          }

          break;
        }

        case "razorpay": {
          const responseRazorpay = await axios.post(
            backendUrl + "/api/orders/razorpay",
            orderData,
            { headers: { token } },
          );
          if (responseRazorpay.data.success) {
            await initPay(responseRazorpay.data);
          } else
            setMessage(
              responseRazorpay.data.message || "Could not start payment.",
            );
          break;
        }

        default:
          break;
      }
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          (error.isAxiosError
            ? "Checkout interrupted. Check My Orders before retrying."
            : error.message),
      );
    } finally {
      setBusy(false);
    }
  };

  if (!token)
    return <Navigate replace to="/login" state={{ from: "/place-order" }} />;
  return (
    <form
      onSubmit={onSubmitHandler}
      className="flex flex-col sm:flex-row justify-between gap-4 pt-5 sm:pt-14 min-h-[80vh] border-t"
    >
      {/* {left side} */}
      <div className="flex flex-col gap-4 w-full sm:max-w-[480px]">
        <div className="text-xl sm:text-2xl my-3">
          <Title text1={"Delivery"} text2={"information"} />
          {profile?.addresses?.length > 0 && (
            <select
              className="mt-4 w-full text-base p-3"
              aria-label="Saved addresses"
              defaultValue=""
              onChange={(e) => {
                const selected = profile.addresses.find(
                  (a) => a._id === e.target.value,
                );
                setFormData(
                  Object.fromEntries(
                    Object.keys(formData).map((k) => [k, selected?.[k] || ""]),
                  ),
                );
              }}
            >
              <option value="">Enter a new address</option>
              {profile.addresses.map((a) => (
                <option key={a._id} value={a._id}>
                  {a.firstName} · {a.street}, {a.city}
                </option>
              ))}
            </select>
          )}
        </div>
        <div className="flex gap-3">
          <input
            required
            onChange={onChangeHandler}
            name="firstName"
            value={formData.firstName}
            className="border border-gray-300 rounded py-1.5 px-3.5 w-full"
            type="text"
            placeholder="First Name"
          />
          <input
            required
            onChange={onChangeHandler}
            name="lastName"
            value={formData.lastName}
            className="border border-gray-300 rounded py-1.5 px-3.5 w-full"
            type="text"
            placeholder="Last Name"
          />
        </div>
        <input
          required
          onChange={onChangeHandler}
          name="email"
          value={formData.email}
          className="border border-gray-300 rounded py-1.5 px-3.5 w-full"
          type="email"
          placeholder="Email Address"
        />
        <input
          required
          onChange={onChangeHandler}
          name="street"
          value={formData.street}
          className="border border-gray-300 rounded py-1.5 px-3.5 w-full"
          type="text"
          placeholder="Street"
        />
        <div className="flex gap-3">
          <input
            required
            onChange={onChangeHandler}
            name="city"
            value={formData.city}
            className="border border-gray-300 rounded py-1.5 px-3.5 w-full"
            type="text"
            placeholder="City"
          />
          <input
            required
            onChange={onChangeHandler}
            name="state"
            value={formData.state}
            className="border border-gray-300 rounded py-1.5 px-3.5 w-full"
            type="text"
            placeholder="State"
          />
        </div>
        <div className="flex gap-3">
          <input
            required
            onChange={onChangeHandler}
            name="zipcode"
            value={formData.zipcode}
            className="border border-gray-300 rounded py-1.5 px-3.5 w-full"
            type="number"
            placeholder="Zipcode"
          />
          <input
            required
            onChange={onChangeHandler}
            name="country"
            value={formData.country}
            className="border border-gray-300 rounded py-1.5 px-3.5 w-full"
            type="text"
            placeholder="Country"
          />
        </div>
        <input
          required
          onChange={onChangeHandler}
          name="phone"
          value={formData.phone}
          className="border border-gray-300 rounded py-1.5 px-3.5 w-full"
          type="number"
          placeholder="Phone Number"
        />
      </div>
      {/* {right side-----------------------------------------------------------------} */}
      <div className="mt-8">
        <div className="mt-8 min-w-80">
          <CartTotal />
        </div>

        <div className="mt-12">
          <Title text1={"Payment"} text2={"method"} />
          {/* {payment method selection------------------------} */}
          <div className="flex gap-3 flex-col lg:flex-row">
            <div
              onClick={() => setMethod("stripe")}
              className="flex items-center gap-3 border p-2 px-3 cursor-pointer"
            >
              <p
                className={`min-w-3.5 h-3.5 border rounded-full ${method === "stripe" ? "bg-green-400" : ""} `}
              ></p>
              <img
                className="h-20 mx-6"
                src={assets.stripe_icon}
                alt="Stripe"
              />
            </div>

            <div
              onClick={() => setMethod("razorpay")}
              className="flex items-center gap-3 border p-2 px-3 cursor-pointer"
            >
              <p
                className={`min-w-3.5 h-3.5 border rounded-full  ${method === "razorpay" ? "bg-green-400" : ""} `}
              ></p>
              <img
                className="h-20 mx-6"
                src={assets.razorpay_icon}
                alt="Razorpay"
              />
            </div>

            <div
              onClick={() => setMethod("cod")}
              className="flex items-center gap-3 border p-2 px-3 cursor-pointer"
            >
              <p
                className={`min-w-3.5 h-3.5 border rounded-full  ${method === "cod" ? "bg-green-400" : ""} `}
              ></p>
              <p className="text-gray-500 text-sm font-medium mx-4">
                CASH ON DELIVERY
              </p>
            </div>
          </div>

          {message && (
            <p role="status" className="my-3 text-sm text-red-800">
              {message}
            </p>
          )}
          <div className="w-full text-end mt-8">
            <button
              type="submit"
              disabled={busy || cartBusy || !!cartError || !catalogReady}
              className="bg-black text-white px-16 py-3 text-sm"
            >
              {busy ? "PROCESSING…" : "PLACE ORDER"}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
};

export default PlaceOrder;
