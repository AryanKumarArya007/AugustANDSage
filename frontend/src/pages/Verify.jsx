import React, { useState, useContext } from "react";
import { ShopContext } from "../context/ShopContext";
import { useSearchParams } from "react-router-dom";
import { useEffect } from "react";
import axios from "axios";

const Verify = () => {
  const [message, setMessage] = useState("");
  const { navigate, token, clearBag, backendUrl } = useContext(ShopContext);
  const [searchParams, setSearchParams] = useSearchParams();

  const success = searchParams.get("success");
  const orderId = searchParams.get("orderId");

  const verifyPayment = async () => {
    try {
      if (!token) {
        return null;
      }
      const response = await axios.post(
        backendUrl + "/api/orders/verifyStripe",
        { success, orderId },
        { headers: { token } },
      );
      if (response.data.success) {
        clearBag();
        navigate("/orders");
      } else {
        navigate("/cart");
      }
    } catch (error) {
      console.log(error);
      setMessage(error.message);
    }
  };

  useEffect(() => {
    verifyPayment();
  }, [token]);

  return (
    <div>
      {message && (
        <p role="status" className="my-3 text-sm text-red-800">
          {message}
        </p>
      )}
    </div>
  );
};

export default Verify;
