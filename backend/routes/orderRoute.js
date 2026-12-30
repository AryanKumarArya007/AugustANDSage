import { cancellationHandlers } from "../controllers/cancellations.js";
import express from "express";
import {
  placeOrder,
  placeOrderStripe,
  placeOrderRazorpay,
  userOrders,
  allOrders,
  updateStatus,
  verifyStripe,
  verifyRazorpay,
} from "../controllers/orderController.js";
import adminAuth from "../middleware/adminAuth.js";
import authUser from "../middleware/auth.js";
import orderModel from "../models/orderModel.js";
import { returnHandlers } from "../controllers/returns.js";

const orderRouter = express.Router();
const { requestReturn, reviewReturn } = returnHandlers(orderModel);

const { cancelMine, cancelAdmin, recordRefund } =
  cancellationHandlers(orderModel);
orderRouter.post("/cancel", authUser, cancelMine);
orderRouter.post("/admin/cancel", adminAuth, cancelAdmin);
orderRouter.post("/admin/cancel/refund", adminAuth, recordRefund);

//Admin features

orderRouter.post("/list", adminAuth, allOrders);
orderRouter.post("/status", adminAuth, updateStatus);
orderRouter.post("/returns/status", adminAuth, reviewReturn);

//Payment features
orderRouter.post("/place", authUser, placeOrder);
orderRouter.post("/stripe", authUser, placeOrderStripe);
orderRouter.post("/razorpay", authUser, placeOrderRazorpay);

//user feature
orderRouter.post("/userorders", authUser, userOrders);
orderRouter.post("/returns", authUser, requestReturn);

//verify payment
orderRouter.post("/verifyStripe", authUser, verifyStripe);
orderRouter.post("/verifyRazorpay", authUser, verifyRazorpay);

export default orderRouter;
