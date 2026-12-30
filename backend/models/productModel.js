import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  composition: String,
  origin: String,
  care: String,
  measurements: String,
  sizeChart: [{ _id: false, size: String, value: String }],
  shippingNote: String,
  catalogId: { type: String, unique: true, sparse: true },
  archived: Boolean,
  price: { type: Number, required: true },
  image: { type: Array, required: true },
  category: { type: String, required: true },
  subCategory: { type: String, required: true },
  sizes: { type: Array, required: true },
  bestseller: { type: Boolean },
  date: { type: Number, required: true },
});

const productModel =
  mongoose.models.product || mongoose.model("product", productSchema);

export default productModel;
