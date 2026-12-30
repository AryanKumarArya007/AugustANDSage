const sevenDays = 7 * 24 * 60 * 60 * 1000;
const nextStates = new Map([
  ["Requested", ["Approved", "Declined"]],
  ["Approved", ["Received", "Declined"]],
  ["Received", ["Refund recorded", "Declined"]],
]);
const validId = (id) => typeof id === "string" && /^[a-f0-9]{24}$/i.test(id);
const validLine = (line) => Number.isSafeInteger(line) && line >= 0;

export function returnDeadline(order) {
  return order.status === "Delivered" && Number.isFinite(order.deliveredAt)
    ? order.deliveredAt + sevenDays
    : null;
}

export async function changeDeliveryStatus(
  model,
  { orderId, status, deliveredAt },
  now = Date.now(),
) {
  if (
    !validId(orderId) ||
    ![
      "Order Placed",
      "Packing",
      "Shipped",
      "Out for delivery",
      "Delivered",
    ].includes(status)
  )
    return false;
  const filter = {
    _id: orderId,
    deliveredAt: null,
    cancelledAt: null,
    $or: [{ paymentMethod: "COD" }, { payment: true }],
  };
  const changes = { status };
  if (status === "Delivered") {
    // Older delivered orders need their real timestamp entered by an admin.
    const stamp = deliveredAt ?? now;
    if (!Number.isSafeInteger(stamp) || stamp > now) return false;
    filter.date = { $lte: stamp };
    filter.status =
      deliveredAt == null ? { $nin: ["Delivered", "Cancelled"] } : "Delivered";
    changes.deliveredAt = stamp;
  } else {
    filter.status = ["Order Placed", "Packing"].includes(status)
      ? { $in: ["Order placed", "Order Placed", "Packing"] }
      : { $nin: ["Delivered", "Cancelled"] };
  }
  return model.findOneAndUpdate(filter, { $set: changes });
}

export function returnHandlers(model) {
  async function requestReturn(req, res) {
    const { orderId, line, conditionConfirmed, userId } = req.body;
    if (
      !validId(orderId) ||
      !validLine(line) ||
      !userId ||
      conditionConfirmed !== true
    ) {
      return res.json({
        success: false,
        message: "Select an item and confirm its condition and tags.",
      });
    }
    const now = Date.now();
    try {
      // Ownership, deadline and duplicate protection are checked in one atomic write.
      const updated = await model.findOneAndUpdate(
        {
          _id: orderId,
          userId,
          status: "Delivered",
          deliveredAt: { $gte: now - sevenDays, $lte: now },
          [`items.${line}`]: { $exists: true },
          "returns.line": { $ne: line },
        },
        {
          $push: {
            returns: {
              line,
              requestedAt: now,
              conditionConfirmed: true,
              status: "Requested",
            },
          },
        },
      );
      return res.json(
        updated
          ? { success: true }
          : {
              success: false,
              message:
                "This item is no longer eligible or a return has already been requested.",
            },
      );
    } catch {
      return res.status(500).json({
        success: false,
        message: "Could not save the return. Please try again.",
      });
    }
  }

  async function reviewReturn(req, res) {
    const { orderId, line, from, status } = req.body;
    if (
      !validId(orderId) ||
      !validLine(line) ||
      !nextStates.get(from)?.includes(status)
    ) {
      return res.json({
        success: false,
        message: "Invalid return status change.",
      });
    }
    try {
      const updated = await model.findOneAndUpdate(
        {
          _id: orderId,
          returns: { $elemMatch: { line, status: from } },
        },
        {
          $set: {
            "returns.$.status": status,
            "returns.$.updatedAt": Date.now(),
          },
        },
      );
      return res.json(
        updated
          ? { success: true }
          : { success: false, message: "Return changed. Refresh the order." },
      );
    } catch {
      return res
        .status(500)
        .json({ success: false, message: "Could not update the return." });
    }
  }
  return { requestReturn, reviewReturn };
}
