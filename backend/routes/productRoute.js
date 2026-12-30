import authUser from "../middleware/auth.js";
import { listReviews, saveReview } from "../controllers/reviewController.js";
import express from "express";
import {
  listProducts,
  singleProduct,
  removeProduct,
  saveProduct,
  manageProducts,
} from "../controllers/productController.js";
import upload from "../middleware/multer.js";
import adminAuth from "../middleware/adminAuth.js";

const productRouter = express.Router();

const images = upload.fields([
  { name: "image1", maxCount: 1 },
  { name: "image2", maxCount: 1 },
  { name: "image3", maxCount: 1 },
  { name: "image4", maxCount: 1 },
]);
productRouter.post("/add", adminAuth, (req, res) =>
  images(req, res, (error) => {
    if (error) return res.json({ success: false, message: error.message });
    return saveProduct(req, res);
  }),
);
productRouter.post("/manage", adminAuth, manageProducts);
productRouter.post("/remove", adminAuth, removeProduct);
productRouter.post("/single", singleProduct);
productRouter.get("/list", listProducts);

productRouter.get("/:productId/reviews", listReviews);
productRouter.post("/:productId/reviews", authUser, saveReview);
export default productRouter;
