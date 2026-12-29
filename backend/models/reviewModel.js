import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    productId: { type: String, required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "user", required: true },
    rating: { type: Number, min: 1, max: 5, required: true },
    text: { type: String, required: true, trim: true, maxlength: 1000 },
  },
  { timestamps: true },
);
schema.index({ productId: 1, user: 1 }, { unique: true });
export default mongoose.models.review || mongoose.model("review", schema);
