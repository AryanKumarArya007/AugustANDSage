import { test } from "node:test";
import assert from "node:assert/strict";
import {
  canCancel,
  cancellationHandlers,
} from "../controllers/cancellations.js";
import {
  changeDeliveryStatus,
  returnDeadline,
} from "../controllers/returns.js";

const orderId = "0123456789abcdef01234567";
const res = { json: (value) => value };
test("Cancellation closes at dispatch, delivery or cancellation", () => {
  for (const status of ["Order placed", "Order Placed", "Packing"])
    assert(canCancel({ status }));
  for (const status of [
    "Shipped",
    "Out for delivery",
    "Delivered",
    "Cancelled",
  ])
    assert(!canCancel({ status }));
  assert(!canCancel({ status: "Packing", deliveredAt: 1234 }));
  assert.equal(returnDeadline({ status: "Cancelled" }), null);
});

test("Only the authenticated owner or an admin may cancel, with the status checked atomically", async () => {
  const writes = [];
  const { cancelMine, cancelAdmin, recordRefund } = cancellationHandlers({
    findOneAndUpdate: (filter, update) => writes.push({ filter, update }),
  });
  const body = { orderId, userId: "owner", cancelledBy: "admin" };
  assert.equal((await cancelMine({ body: { orderId } }, res)).success, false);
  assert.equal(
    (await cancelAdmin({ body: { orderId: "bad" } }, res)).success,
    false,
  );
  assert.equal(writes.length, 0);
  await cancelMine({ body }, res);
  await cancelAdmin({ body }, res);
  assert.equal(writes[0].filter.userId, "owner");
  assert.equal(writes[0].update.$set.cancelledBy, "customer");
  assert.equal(writes[1].filter.userId, undefined);
  assert.equal(writes[1].update.$set.cancelledBy, "admin");
  for (const { filter, update } of writes) {
    assert.deepEqual(filter.status.$in, [
      "Order placed",
      "Order Placed",
      "Packing",
    ]);
    assert.equal(filter.cancelledAt, null);
    assert.equal(filter.deliveredAt, null);
    assert.equal(update.$set.status, "Cancelled");
    assert.equal(update.$set.payment, undefined);
  }
  await recordRefund({ body }, res);
  assert.deepEqual(writes[2].filter, {
    _id: orderId,
    status: "Cancelled",
    payment: true,
    refundRecordedAt: null,
  });
});

test("A stale shipping update cannot reopen a cancelled order", async () => {
  const model = { findOneAndUpdate: (filter) => filter };
  for (const status of [
    "Packing",
    "Shipped",
    "Out for delivery",
    "Delivered",
  ]) {
    const filter = await changeDeliveryStatus(model, { orderId, status });
    assert.equal(filter.cancelledAt, null);
    if (status === "Packing") assert(!filter.status.$in.includes("Shipped"));
    else assert(filter.status.$nin.includes("Cancelled"));
  }
});
