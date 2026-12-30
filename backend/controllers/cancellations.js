const open = ["Order placed", "Order Placed", "Packing"];
const validId = (id) => typeof id === "string" && /^[a-f0-9]{24}$/i.test(id);

export function canCancel(order) {
  return (
    open.includes(order.status) &&
    order.deliveredAt == null &&
    !order.cancelledAt
  );
}

export function cancellationHandlers(model) {
  // The route middleware determines the actor. Never take it from the client.
  const cancel = (actor) => async (req, res) => {
    const { orderId, userId } = req.body;
    if (!validId(orderId) || (actor === "customer" && !userId))
      return res.json({ success: false, message: "Invalid order." });
    const filter = {
      _id: orderId,
      status: { $in: open },
      deliveredAt: null,
      cancelledAt: null,
    };
    if (actor === "customer") filter.userId = userId;
    try {
      const updated = await model.findOneAndUpdate(filter, {
        $set: {
          status: "Cancelled",
          cancelledAt: Date.now(),
          cancelledBy: actor,
        },
      });
      return res.json(
        updated
          ? { success: true }
          : {
              success: false,
              message:
                "Order cannot be cancelled. Refresh to see its current status.",
            },
      );
    } catch {
      return res
        .status(500)
        .json({
          success: false,
          message: "Could not cancel this order. Please try again.",
        });
    }
  };
  async function recordRefund(req, res) {
    const { orderId } = req.body;
    if (!validId(orderId))
      return res.json({ success: false, message: "Invalid order." });
    try {
      const updated = await model.findOneAndUpdate(
        {
          _id: orderId,
          status: "Cancelled",
          payment: true,
          refundRecordedAt: null,
        },
        { $set: { refundRecordedAt: Date.now() } },
      );
      return res.json(
        updated
          ? { success: true }
          : {
              success: false,
              message: "No outstanding refund for this cancellation.",
            },
      );
    } catch {
      return res
        .status(500)
        .json({ success: false, message: "Could not record the refund." });
    }
  }
  return {
    cancelMine: cancel("customer"),
    cancelAdmin: cancel("admin"),
    recordRefund,
  };
}
