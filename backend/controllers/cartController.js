import userModel from "../models/userModel.js";

function validKey(value) {
  return (
    typeof value === "string" &&
    value.trim() &&
    value.length <= 200 &&
    !value.startsWith("$") &&
    !value.includes("\0") &&
    !Object.hasOwn(Object.prototype, value) &&
    value !== "prototype"
  );
}

function validQuantity(n) {
  return Number.isSafeInteger(n) && n >= 0;
}

export function applyCartChanges(cart, changes, increment) {
  const next = structuredClone(cart);
  for (const { itemId, size, quantity } of changes) {
    if (!validKey(itemId) || !validKey(size) || !validQuantity(quantity))
      throw new Error("Invalid cart item");
    const sizes = (next[itemId] ??= {});
    const total = increment ? (sizes[size] || 0) + quantity : quantity;
    if (!validQuantity(total)) throw new Error("Invalid quantity");
    if (total) sizes[size] = total;
    else delete sizes[size];
    if (!Object.keys(sizes).length) delete next[itemId];
  }
  return next;
}

// Compare the previous cart before writing so overlapping requests cannot
// overwrite each other. Replace the whole object to support sizes like 7.5.
function cartHandler(action) {
  return async (req, res) => {
    const { userId, itemId, size, quantity, items } = req.body;
    const changes =
      action === "get"
        ? []
        : action === "merge"
          ? items
          : [{ itemId, size, quantity: action === "add" ? 1 : quantity }];
    if (!Array.isArray(changes))
      return res.json({ success: false, message: "Invalid bag" });
    try {
      for (let attempt = 0; attempt < 5; attempt++) {
        const user = await userModel.findById(userId).select("cartData").lean();
        if (!user)
          return res.json({ success: false, message: "Please sign in again" });
        if (!changes.length)
          return res.json({ success: true, cartData: user.cartData || {} });
        const cartData = applyCartChanges(
          user.cartData || {},
          changes,
          action !== "update",
        );
        const result = await userModel.updateOne(
          { _id: userId, cartData: user.cartData ?? null },
          { $set: { cartData } },
        );
        if (result.matchedCount) return res.json({ success: true, cartData });
      }
      res.json({ success: false, message: "Bag changed. Please try again." });
    } catch {
      res.json({
        success: false,
        message: "Could not update your bag. Please try again.",
      });
    }
  };
}

export const addToCart = cartHandler("add");
export const updateCart = cartHandler("update");
export const getUserCart = cartHandler("get");
export const mergeCart = cartHandler("merge");
