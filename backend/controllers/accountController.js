import validator from "validator";
import User from "../models/userModel.js";
export async function account(req, res) {
  const { userId, action } = req.body;
  const fail = (message) => res.json({ success: false, message });
  try {
    let update;
    switch (action) {
      case "read":
        break;
      case "profile": {
        const { name, email } = req.body;
        if (
          typeof name !== "string" ||
          !name.trim() ||
          name.length > 80 ||
          typeof email !== "string" ||
          !validator.isEmail(email.trim())
        )
          return fail("Enter a valid name and email");
        update = { $set: { name: name.trim(), email: email.trim() } };
        break;
      }
case "wishlist":{
const {productId,saved}=req.body
if(typeof productId!=='string'||!/^(as-[a-z0-9_-]{1,150}|[a-f0-9]{24})$/i.test(productId)||typeof saved!=='boolean')return fail("Invalid product")
update=saved?{$addToSet:{wishlist:productId}}:{$pull:{wishlist:productId}}
break
}
      default:
        return fail("Unknown account operation");
    }
    const profile = await (
      update
        ? User.findByIdAndUpdate(userId, update, {
            new: true,
            runValidators: true,
          })
        : User.findById(userId)
    ).select("name email wishlist");
    if (!profile) return fail("Please sign in again");
    res.json({ success: true, profile });
  } catch (e) {
    fail(
      e.code === 11000
        ? "Email is already registered"
        : "Could not update your account",
    );
  }
}
