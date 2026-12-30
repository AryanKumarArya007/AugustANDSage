import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  items: { type: Array, required: true },
  amount: { type: Number, required: true },
  address: { type: Object, required: true },
  status: { type: String, required: true, default: "Order placed" },
  paymentMethod: { type: String, required: true },
  payment: { type: Boolean, required: true, default: false },
  date: { type: Number, required: true },
  razorpayOrderId: { type: String, select: false },
  paymentReference: { type: String, select: false },
  stripeSessionId: { type: String, select: false },
  deliveredAt: Number,
  cancelledAt: Number,
  cancelledBy: { type: String, enum: ["admin", "customer"] },
  refundRecordedAt: Number,
  returns: [
    {
      line: { type: Number, required: true },
      requestedAt: { type: Number, required: true },
      conditionConfirmed: { type: Boolean, required: true },
      status: {
        type: String,
        enum: [
          "Requested",
          "Approved",
          "Declined",
          "Received",
          "Refund recorded",
        ],
        required: true,
      },
      updatedAt: Number,
    },
  ],
});

const orderModel =
  mongoose.models.order || mongoose.model("order", orderSchema);

export default orderModel;
