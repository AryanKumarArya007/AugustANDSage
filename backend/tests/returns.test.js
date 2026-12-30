import { test } from "node:test";
import assert from "node:assert/strict";
import {
  changeDeliveryStatus,
  returnDeadline,
  returnHandlers,
} from "../controllers/returns.js";

const orderId = "0123456789abcdef01234567";
const week = 7 * 24 * 60 * 60 * 1000;
const res = { json: (value) => value };

test("Only delivery sets the seven-day window, including historical delivery dates", async () => {
  const model = { findOneAndUpdate: (filter, update) => ({ filter, update }) };
  const now = 2 * week;
  const input = { orderId, status: "Delivered" };
  const result = await changeDeliveryStatus(model, input, now);
  assert.equal(result.filter.deliveredAt, null);
  assert.deepEqual(result.filter.status, { $nin: ["Delivered","Cancelled"] });
  assert.equal(returnDeadline(result.update.$set), now + week);
  assert.equal(returnDeadline(input), null);
  assert.equal(returnDeadline({ status: "Shipped", deliveredAt: now }), null);
  assert.equal(
    await changeDeliveryStatus(model, { ...input, deliveredAt: now + 1 }, now),
    false,
  );
  const legacy = await changeDeliveryStatus(
    model,
    { ...input, deliveredAt: 100 },
    now,
  );
  assert.equal(legacy.filter.status, "Delivered");
  assert.equal(returnDeadline(legacy.update.$set), 100 + week);
});

test("Request requires confirmation and checks ownership, line, deadline and duplicates in one write", async () => {
  const writes = [];
  const { requestReturn } = returnHandlers({
    findOneAndUpdate: (filter, update) => writes.push({ filter, update }),
  });
  const body = { orderId, userId: "owner", line: 1, conditionConfirmed: true };
  for (const invalid of [
    { conditionConfirmed: false },
    { line: -1 },
    { line: "1" },
    { line: 0.5 },
  ]) {
    assert.equal(
      (await requestReturn({ body: { ...body, ...invalid } }, res)).success,
      false,
    );
  }
  assert.equal(writes.length, 0);
  assert.equal((await requestReturn({ body }, res)).success, true);
  const { filter, update } = writes[0];
  const now = update.$push.returns.requestedAt;
  assert.deepEqual(filter, {
    _id: orderId,
    userId: "owner",
    status: "Delivered",
    deliveredAt: { $gte: now - week, $lte: now },
    "items.1": { $exists: true },
    "returns.line": { $ne: 1 },
  });
  assert.equal(update.$push.returns.status, "Requested");
});

test("Return status cannot skip receipt or be changed after completion", async () => {
  const { reviewReturn } = returnHandlers({ findOneAndUpdate: () => true });
  for (const [from, status, allowed] of [
    ["Requested", "Approved", true],
    ["Requested", "Refund recorded", false],
    ["Approved", "Received", true],
    ["Received", "Refund recorded", true],
    ["Refund recorded", "Declined", false],
    ["Declined", "Approved", false],
  ]) {
    assert.equal(
      (await reviewReturn({ body: { orderId, line: 0, from, status } }, res))
        .success,
      allowed,
    );
  }
});
