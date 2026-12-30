import Stripe from "stripe";
import Razorpay from "razorpay";
import utils from "razorpay/dist/utils/razorpay-utils.js";
import { isDeepStrictEqual } from "node:util";
import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";
import { CheckoutError, delivery, quote, returnOrigin } from "./checkout.js";

const pending = "Awaiting payment";
const paise = (order) => Math.round(order.amount * 100);
const secret = (name) => process.env[name]?.trim();
function gateway(method) {
  if (method === "Stripe" && secret("STRIPE_SECRET_KEY"))
    return new Stripe(secret("STRIPE_SECRET_KEY"), {
      timeout: 9000,
      maxNetworkRetries: 1,
    });
  if (
    method === "Razorpay" &&
    /^rzp_(test|live)_/.test(secret("RAZORPAY_KEY_ID")) &&
    secret("RAZORPAY_KEY_SECRET")
  )
    return new Razorpay({
      key_id: secret("RAZORPAY_KEY_ID"),
      key_secret: secret("RAZORPAY_KEY_SECRET"),
    });
  throw new CheckoutError(
    method + " is unavailable. Choose another payment method.",
  );
}

async function clearPurchasedBag(order) {
  const user = await userModel.findById(order.userId).select("cartData").lean();
  const purchased = {};
  for (const { _id, size, quantity } of order.items) {
    (purchased[_id] ??= {})[size] = quantity;
  }
  if (isDeepStrictEqual(user?.cartData, purchased))
    await userModel.updateOne(
      { _id: order.userId, cartData: { $eq: user.cartData } },
      { $set: { cartData: {} } },
    );
}

export function checkout(method, client = gateway) {
  return async (req, res) => {
    try {
      const api = method === "COD" ? null : client(method);
      const data = await quote(req.body);
      const order = new orderModel({
        ...data,
        paymentMethod: method,
        payment: false,
        status: api ? pending : "Order Placed",
      });
      const id = String(order._id);
      let result = {};
      if (method === "Stripe") {
        const origin = returnOrigin(req.headers.origin);
        const session = await api.checkout.sessions.create(
          {
            mode: "payment",
            client_reference_id: id,
            customer_email: data.address.email,
            success_url: origin + "/verify?success=true&orderId=" + id,
            cancel_url: origin + "/cart",
            line_items: [
              ...data.items,
              { name: "Delivery", price: delivery, quantity: 1 },
            ].map((item) => ({
              price_data: {
                currency: "inr",
                product_data: { name: item.name },
                unit_amount: Math.round(item.price * 100),
              },
              quantity: item.quantity,
            })),
          },
          { idempotencyKey: id },
        );
        order.stripeSessionId = session.id;
        result = { session_url: session.url };
      } else if (method === "Razorpay") {
        const remote = await api.orders.create({
          amount: paise(order),
          currency: "INR",
          receipt: id,
        });
        order.razorpayOrderId = remote.id;
        result = {
          order: {
            id: remote.id,
            currency: remote.currency,
            amount: remote.amount,
          },
          key: secret("RAZORPAY_KEY_ID"),
        };
      }
      await order.save();
      if (!api)
        await clearPurchasedBag(order).catch(() =>
          console.error("Bag sync failed after COD order"),
        );
      return res.json({ success: true, ...result });
    } catch (error) {
      if (!(error instanceof CheckoutError))
        console.error(
          "Checkout unavailable",
          method,
          error.statusCode,
          error.type,
        );
      return res.json({
        success: false,
        message:
          error instanceof CheckoutError
            ? error.message
            : "Could not start checkout. Please try again or choose another method.",
      });
    }
  };
}

export function matches(order, remote) {
  if (!remote || remote.amount_refunded > 0) return false;
  if (order.paymentMethod === "Stripe")
    return (
      remote.id === order.stripeSessionId &&
      remote.mode === "payment" &&
      remote.payment_status === "paid" &&
      remote.client_reference_id === String(order._id) &&
      remote.currency === "inr" &&
      remote.amount_total === paise(order)
    );
  return (
    remote.order_id === order.razorpayOrderId &&
    remote.status === "captured" &&
    remote.currency === "INR" &&
    remote.amount === paise(order)
  );
}

// Callback, webhook and a later order refresh can race. Only one may
// promote this checkout to a fulfilment-ready order or touch the bag.
export async function settle(order, remote) {
  if (!matches(order, remote)) return false;
  const updated = await orderModel.findOneAndUpdate(
    {
      _id: order._id,
      userId: order.userId,
      status: pending,
      payment: false,
      paymentMethod: order.paymentMethod,
    },
    {
      $set: {
        payment: true,
        status: "Order Placed",
        paymentReference:
          order.paymentMethod === "Stripe" ? remote.payment_intent : remote.id,
      },
    },
  );
  if (updated)
    await clearPurchasedBag(order).catch(() =>
      console.error("Bag sync failed after payment"),
    );
  return (
    !!updated || !!(await orderModel.exists({ _id: order._id, payment: true }))
  );
}
const ids = "+stripeSessionId +razorpayOrderId";
const unconfirmed = {
  success: false,
  message: "Payment not confirmed yet. Check My Orders before paying again.",
};
export function verify(method, client = gateway) {
  return async (req, res) => {
    try {
      const {
        userId,
        orderId,
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
      } = req.body;
      const stripe = method === "Stripe";
      if (
        stripe
          ? typeof orderId !== "string" || !/^[a-f0-9]{24}$/.test(orderId)
          : ![razorpay_order_id, razorpay_payment_id, razorpay_signature].every(
              (v) => typeof v === "string" && /^[\w]+$/.test(v),
            )
      )
        return res.json(unconfirmed);
      const filter = stripe
        ? { _id: orderId }
        : { razorpayOrderId: razorpay_order_id };
      const order = await orderModel
        .findOne({ ...filter, userId, paymentMethod: method })
        .select(ids);
      if (!order) return res.json(unconfirmed);
      if (
        !stripe &&
        !utils.validatePaymentVerification(
          { order_id: order.razorpayOrderId, payment_id: razorpay_payment_id },
          razorpay_signature,
          secret("RAZORPAY_KEY_SECRET"),
        )
      )
        return res.json(unconfirmed);
      if (order.payment) return res.json({ success: true });
      const api = client(method);
      const remote = stripe
        ? await api.checkout.sessions.retrieve(order.stripeSessionId)
        : await api.payments.fetch(razorpay_payment_id);
      if (!stripe && remote.id !== razorpay_payment_id)
        return res.json(unconfirmed);
      return res.json(
        (await settle(order, remote)) ? { success: true } : unconfirmed,
      );
    } catch {
      return res.json(unconfirmed);
    }
  };
}

// Recover a closed checkout window even when webhooks have not been configured.
export async function reconcile(userId, client = gateway) {
  const recent = await orderModel
    .find({ userId, status: pending, date: { $gt: Date.now() - 3 * 86400000 } })
    .select(ids)
    .sort({ date: -1 })
    .limit(3);
  const results = await Promise.allSettled(
    recent.map(async (order) => {
      const api = client(order.paymentMethod);
      if (order.paymentMethod === "Stripe")
        return settle(
          order,
          await api.checkout.sessions.retrieve(order.stripeSessionId),
        );
      const payments = await api.orders.fetchPayments(order.razorpayOrderId);
      const paid = payments.items.find((item) => matches(order, item));
      return paid && settle(order, paid);
    }),
  );
  return results.some((r) => r.value === true);
}

export function webhook(method) {
  return async (req, res) => {
    const stripe = method === "Stripe";
    const signingKey = secret(
      stripe ? "STRIPE_WEBHOOK_SECRET" : "RAZORPAY_WEBHOOK_SECRET",
    );
    if (!signingKey) return res.sendStatus(503);
    let remote, filter;
    try {
      if (stripe) {
        const event = gateway(method).webhooks.constructEvent(
          req.body,
          req.headers["stripe-signature"],
          signingKey,
        );
        if (
          ![
            "checkout.session.completed",
            "checkout.session.async_payment_succeeded",
          ].includes(event.type)
        )
          return res.sendStatus(200);
        remote = event.data.object;
        filter = { stripeSessionId: remote.id };
      } else {
        if (
          !utils.validateWebhookSignature(
            req.body,
            req.headers["x-razorpay-signature"],
            signingKey,
          )
        )
          return res.sendStatus(400);
        const event = JSON.parse(req.body.toString());
        if (event.event !== "payment.captured") return res.sendStatus(200);
        remote = event.payload.payment.entity;
        filter = { razorpayOrderId: remote.order_id };
      }
      if (!Object.values(filter)[0]) return res.sendStatus(400);
    } catch {
      return res.sendStatus(400);
    }
    try {
      const order = await orderModel
        .findOne({ ...filter, paymentMethod: method })
        .select(ids);
      if (order && !order.payment) await settle(order, remote);
      return res.sendStatus(200);
    } catch {
      return res.sendStatus(500);
    }
  };
}
