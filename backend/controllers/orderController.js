import { canCancel } from "./cancellations.js";
import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";
import Stripe from "stripe";
import razorpay from "razorpay";
import { changeDeliveryStatus, returnDeadline } from "./returns.js";

//global variables
const currency = "inr";
const deliveryCharge = 10;

//gateway initialise
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const razorpayInstance = new razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

//placing order using COD method
const placeOrder = async (req, res) => {
  try {
    const { userId, items, amount, address } = req.body;

    const orderData = {
      userId,
      items,
      amount,
      address,
      paymentMethod: "COD",
      payment: false,
      date: Date.now(),
    };
    const newOrder = new orderModel(orderData);
    await newOrder.save();

    await userModel.findByIdAndUpdate(userId, { cartData: {} });

    res.json({ success: true, message: "Order Placed" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

//placing order using stripe method
const placeOrderStripe = async (req, res) => {
  try {
    const { userId, items, amount, address } = req.body;
    const { origin } = req.headers;

    const orderData = {
      userId,
      items,
      amount,
      address,
      paymentMethod: "Stripe",
      payment: false,
      date: Date.now(),
    };
    const newOrder = new orderModel(orderData);
    await newOrder.save();

    const line_items = items.map((item) => ({
      price_data: {
        currency: currency,
        product_data: {
          name: item.name,
        },
        unit_amount: Math.round(item.price * 100),
      },
      quantity: item.quantity,
    }));

    line_items.push({
      price_data: {
        currency: currency,
        product_data: {
          name: "Delivery Charges",
        },
        unit_amount: deliveryCharge * 100,
      },
      quantity: 1,
    });

    const session = await stripe.checkout.sessions.create({
      success_url: `${origin}/verify?success=true&orderId=${newOrder._id}`,
      cancel_url: `${origin}/verify?success=false&orderId=${newOrder._id}`,
      line_items,
      mode: "payment",
    });

    await orderModel.updateOne(
      { _id: newOrder._id },
      { $set: { stripeSessionId: session.id } },
    );
    res.json({ success: true, session_url: session.url });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// A payment may settle while the customer or store is cancelling. Keep the
// cancellation and flag the payment for review without clearing a newer bag.
async function recordPayment(userId, orderId, paymentMethod, res) {
  const order = await orderModel.findOneAndUpdate(
    { _id: orderId, userId, paymentMethod },
    { $set: { payment: true } },
  );
  if (!order) return res.json({ success: false, message: "Order not found." });
  if (order.status === "Cancelled")
    return res.json({
      success: false,
      cancelled: true,
      message: "Order cancelled. Refund pending.",
    });
  if (!order.payment)
    await userModel.findByIdAndUpdate(userId, { cartData: {} });
  return res.json({ success: true });
}

const verifyStripe = async (req, res) => {
  const { orderId, success, userId } = req.body;
  try {
    if (success !== "true") return res.json({ success: false });
    const order = await orderModel
      .findOne({ _id: orderId, userId, paymentMethod: "Stripe" })
      .select("+stripeSessionId");
    if (!order?.stripeSessionId)
      return res.json({
        success: false,
        message: "Payment session unavailable.",
      });
    const session = await stripe.checkout.sessions.retrieve(
      order.stripeSessionId,
    );
    if (session.payment_status !== "paid")
      return res.json({ success: false, message: "Payment not confirmed." });
    return await recordPayment(userId, orderId, "Stripe", res);
  } catch {
    res.json({
      success: false,
      message: "Could not confirm payment. Please try again.",
    });
  }
};

//placing order using Razorpay method
const placeOrderRazorpay = async (req, res) => {
  try {
    const { userId, items, amount, address } = req.body;

    const orderData = {
      userId,
      items,
      amount,
      address,
      paymentMethod: "Razorpay",
      payment: false,
      date: Date.now(),
    };
    const newOrder = new orderModel(orderData);
    await newOrder.save();

    const options = {
      amount: Math.round(amount * 100),
      currency: currency.toUpperCase(),
      receipt: newOrder._id.toString(),
    };
    await razorpayInstance.orders.create(options, (error, order) => {
      if (error) {
        console.log(error);
        return res.json({ success: false, message: error });
      }
      res.json({ success: true, order });
    });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

const verifyRazorpay = async (req, res) => {
  try {
    const { userId, razorpay_order_id } = req.body;
    const orderInfo = await razorpayInstance.orders.fetch(razorpay_order_id);
    if (orderInfo.status === "paid") {
      return await recordPayment(userId, orderInfo.receipt, "Razorpay", res);
    } else {
      res.json({ success: false, message: "Payment Failed" });
    }
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

//all orders data for admin panel
const allOrders = async (req, res) => {
  try {
    const orders = await orderModel.find({}).lean();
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
    const orders = await orderModel.find({ userId }).lean();
    res.json({
      success: true,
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
