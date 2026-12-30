import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import Stripe from "stripe";
import Order from "../models/orderModel.js";
import Product from "../models/productModel.js";
import User from "../models/userModel.js";
import {
  checkout,
  verify,
  webhook,
  matches,
  reconcile,
} from "../controllers/payments.js";
import { quote } from "../controllers/checkout.js";

const id = "0123456789abcdef01234567";
const address = {
  firstName: "Demo",
  lastName: "User",
  email: "sample@example.com",
  phone: "9999999999",
  street: "Sample",
  city: "Delhi",
  country: "India",
  state: "Delhi",
  zipcode: "110001",
};
const item = {
  _id: "as-shirt",
  name: "Shirt",
  price: 1299,
  sizes: ["M"],
  image: ["one", "two", "three"],
};
const body = {
  address,
  userId: "owner",
  items: [{ _id: item._id, quantity: 2, size: "M", price: 1 }],
  amount: 2608,
};
const response = { json: (x) => x, sendStatus: (x) => x };
const stripeOrder = {
  ...body,
  _id: id,
  stripeSessionId: "cs_test",
  paymentMethod: "Stripe",
};
const session = {
  id: "cs_test",
  payment_status: "paid",
  mode: "payment",
  payment_intent: "pi_test",
  client_reference_id: id,
  amount_total: 260800,
  currency: "inr",
};
const razorOrder = {
  ...body,
  _id: id,
  razorpayOrderId: "order_demo",
  paymentMethod: "Razorpay",
};
const payment = {
  id: "pay_demo",
  order_id: "order_demo",
  status: "captured",
  currency: "INR",
  amount: 260800,
};
const sign = (value, key) =>
  createHmac("sha256", key).update(value).digest("hex");
process.env.RAZORPAY_KEY_ID = "rzp_test_sample";
process.env.RAZORPAY_KEY_SECRET = "test-secret";
process.env.STRIPE_SECRET_KEY = "sk_test_demo";
process.env.RAZORPAY_WEBHOOK_SECRET = "rzp_hook";
process.env.STRIPE_WEBHOOK_SECRET = "whsec_demo";
delete process.env.STOREFRONT_URL;
function catalog(t, rows = []) {
  t.mock.method(globalThis, "fetch", async () => Response.json([item]));
  t.mock.method(Product, "find", () => ({ lean: async () => rows }));
}
test("Reprice products and delivery server-side, checking size, archive and overrides", async (t) => {
  const rows = [];
  catalog(t, rows);
  assert.equal((await quote(body)).items[0].price, 1299);
  await assert.rejects(quote({ ...body, amount: 12 }), /total/);
  for (const invalid of [
    { quantity: -1 },
    { quantity: 1.5 },
    { size: "L" },
    { _id: "missing" },
  ])
    await assert.rejects(
      quote({ ...body, items: [{ ...body.items[0], ...invalid }] }),
      /unavailable/,
    );
  rows.push({ ...item, catalogId: item._id, price: 1500 });
  assert.equal((await quote({ ...body, amount: 3010 })).items[0].price, 1500);
  rows[0].archived = true;
  await assert.rejects(quote(body), /unavailable/);
});
test("Hosted Stripe and Razorpay checkout bind the remote IDs before responding", async (t) => {
  catalog(t);
  let stored, options;
  t.mock.method(Order.prototype, "save", async function () {
    stored = this;
  });
  const req = { body, headers: { origin: "https://untrusted.example" } };
  const stripe = await checkout("Stripe", () => ({
    checkout: {
      sessions: {
        create: async (p) => {
          options = p;
          return { ...session, url: "https://checkout.stripe.com/test" };
        },
      },
    },
  }))(req, response);
  assert.equal(stripe.success, true);
  assert.equal(stored.status, "Awaiting payment");
  assert.equal(stored.stripeSessionId, session.id);
  assert.equal(options.client_reference_id, String(stored._id));
  assert.equal(
    options.success_url,
    "https://august-frontend2.vercel.app/verify?success=true&orderId=" +
      stored._id,
  );
  assert.equal(
    options.line_items.reduce(
      (n, i) => n + i.quantity * i.price_data.unit_amount,
      0,
    ),
    260800,
  );
  const r = await checkout("Razorpay", () => ({
    orders: {
      create: async (p) => {
        options = p;
        return { ...p, id: payment.order_id };
      },
    },
  }))(req, response);
  assert.equal(r.key, "rzp_test_sample");
  assert.equal(stored.razorpayOrderId, payment.order_id);
  assert.deepEqual(options, {
    currency: "INR",
    receipt: String(stored._id),
    amount: 260800,
  });
  assert.ok(!JSON.stringify(r).includes("test-secret"));
});
test("Unpaid, authorized, mismatched and refunded payments cannot fulfil orders", () => {
  assert(matches(stripeOrder, session));
  assert(matches(razorOrder, payment));
  for (const change of [
    { id: "other" },
    { payment_status: "unpaid" },
    { amount_total: 1 },
    { currency: "usd" },
    { client_reference_id: "other" },
  ])
    assert(!matches(stripeOrder, { ...session, ...change }));
  for (const change of [
    { status: "authorized" },
    { order_id: "other" },
    { amount: 1 },
    { currency: "USD" },
    { amount_refunded: 5 },
  ])
    assert(!matches(razorOrder, { ...payment, ...change }));
});
function database(t, order, cart = { "as-shirt": { M: 2 } }) {
  let paid = false,
    clears = 0;
  t.mock.method(Order, "findOne", (filter) => ({
    select: async () =>
      filter.userId && filter.userId !== order.userId ? null : order,
  }));
  t.mock.method(Order, "findOneAndUpdate", async (filter, update) => {
    assert.equal(filter.status, "Awaiting payment");
    assert.equal(filter.payment, false);
    assert.equal(update.$set.payment, true);
    if (paid) return null;
    paid = true;
    return order;
  });
  t.mock.method(Order, "exists", async () => paid);
  t.mock.method(User, "findById", () => ({
    select: () => ({ lean: async () => ({ cartData: cart }) }),
  }));
  t.mock.method(User, "updateOne", async () => {
    clears++;
  });
  return () => ({ paid, clears });
}
test("Razorpay checks ownership and signature, then captures only one fulfilment across retries", async (t) => {
  const state = database(t, razorOrder);
  let reads = 0;
  const handler = verify("Razorpay", () => ({
    payments: {
      fetch: async () => {
        reads++;
        return payment;
      },
    },
  }));
  const payload = {
    userId: "owner",
    razorpay_order_id: payment.order_id,
    razorpay_payment_id: payment.id,
    razorpay_signature: sign("order_demo|pay_demo", "test-secret"),
  };
  for (const change of [{ userId: "someone" }, { razorpay_signature: "bad" }])
    assert.equal(
      (await handler({ body: { ...payload, ...change } }, response)).success,
      false,
    );
  assert.equal(reads, 0);
  for (let i = 0; i < 2; i++)
    assert.equal((await handler({ body: payload }, response)).success, true);
  assert.deepEqual(state(), { paid: true, clears: 1 });
});
test("Stripe redirects cannot spoof success, later purchases survive a valid callback", async (t) => {
  const state = database(t, stripeOrder, { "as-shirt": { M: 3 } });
  const handler = verify("Stripe", () => ({
    checkout: { sessions: { retrieve: async () => session } },
  }));
  assert.equal(
    (
      await handler(
        { body: { orderId: id, userId: "other", success: "true" } },
        response,
      )
    ).success,
    false,
  );
  assert.equal(
    (await handler({ body: { orderId: id, userId: "owner" } }, response))
      .success,
    true,
  );
  assert.deepEqual(state(), { paid: true, clears: 0 });
});
for (const method of ["Stripe", "Razorpay"])
  test(
    method + " verifies raw webhook bodies and handles duplicate events",
    async (t) => {
      const stripe = method === "Stripe",
        state = database(t, stripe ? stripeOrder : razorOrder);
      const payload = JSON.stringify(
        stripe
          ? { type: "checkout.session.completed", data: { object: session } }
          : {
              event: "payment.captured",
              payload: { payment: { entity: payment } },
            },
      );
      const headers = stripe
        ? {
            "stripe-signature": Stripe.webhooks.generateTestHeaderString({
              payload,
              secret: "whsec_demo",
            }),
          }
        : { "x-razorpay-signature": sign(payload, "rzp_hook") };
      const handler = webhook(method);
      assert.equal(
        await handler({ body: Buffer.from(payload + " "), headers }, response),
        400,
      );
      assert.equal(state().paid, false);
      for (let i = 0; i < 2; i++)
        assert.equal(
          await handler({ body: Buffer.from(payload), headers }, response),
          200,
        );
      assert.deepEqual(state(), { paid: true, clears: 1 });
    },
  );

test("My Orders recovers a captured payment if checkout closed before returning", async (t) => {
  const state = database(t, razorOrder);
  t.mock.method(Order, "find", (filter) => {
    assert.equal(filter.userId, "owner");
    return {
      select: () => ({ sort: () => ({ limit: async () => [razorOrder] }) }),
    };
  });
  assert.equal(
    await reconcile("owner", () => ({
      orders: {
        fetchPayments: async (orderId) => {
          assert.equal(orderId, payment.order_id);
          return { items: [payment] };
        },
      },
    })),
    true,
  );
  assert.deepEqual(state(), { paid: true, clears: 1 });
});
test("COD stays independent of gateway configuration", async (t) => {
  catalog(t);
  let saved;
  t.mock.method(Order.prototype, "save", async function () {
    saved = this;
  });
  t.mock.method(User, "findById", () => ({
    select: () => ({ lean: async () => null }),
  }));
  assert.equal(
    (
      await checkout("COD", () => {
        throw Error("unexpected gateway");
      })({ body }, response)
    ).success,
    true,
  );
  assert.equal(saved.status, "Order Placed");
  assert.equal(saved.payment, false);
});
