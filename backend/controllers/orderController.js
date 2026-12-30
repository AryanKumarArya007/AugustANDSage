import { canCancel } from "./cancellations.js";
import orderModel from "../models/orderModel.js";
import { changeDeliveryStatus, returnDeadline } from "./returns.js";
import { checkout, verify, reconcile } from "./payments.js";
const placeOrder = checkout("COD");
const placeOrderStripe = checkout("Stripe");
const placeOrderRazorpay = checkout("Razorpay");
const verifyStripe = verify("Stripe");
const verifyRazorpay = verify("Razorpay");
const confirmed = {
  $or: [{ paymentMethod: "COD" }, { payment: true }, { status: "Cancelled" }],
};

//all orders data for admin panel
const allOrders = async (req, res) => {
  try {
    const orders = await orderModel.find(confirmed).lean();
    res.json({
      success: true,
      orders: orders.map((order) => ({
        ...order,
        canCancel: canCancel(order),
      })),
    });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

//user order data for frontend
const userOrders = async (req, res) => {
  try {
    const { userId } = req.body;
    const recovered = await reconcile(userId);
    const orders = await orderModel.find({ userId, ...confirmed }).lean();
    res.json({
      success: true,
      recovered,
      orders: orders.map((order) => ({
        ...order,
        canCancel: canCancel(order),
        returnUntil: returnDeadline(order),
      })),
    });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

//update order status
const updateStatus = async (req, res) => {
  try {
    const updated = await changeDeliveryStatus(orderModel, req.body);
    if (!updated)
      return res.json({
        success: false,
        message:
          "Check the order status and delivery date. A recorded delivery cannot be reset.",
      });
    res.json({ success: true, message: "Status Updated" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

export {
  verifyRazorpay,
  verifyStripe,
  placeOrder,
  placeOrderStripe,
  placeOrderRazorpay,
  userOrders,
  allOrders,
  updateStatus,
};
