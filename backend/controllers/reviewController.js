import Review from "../models/reviewModel.js";
export async function listReviews(req, res) {
  try {
    const reviews = await Review.find({ productId: req.params.productId })
      .sort({ updatedAt: -1 })
      .populate("user", "name")
      .lean();
    res.json({
      success: true,
      reviews: reviews.map(({ _id, user, rating, text, updatedAt }) => ({
        _id,
        name: user?.name?.split(" ")[0] || "Customer",
        rating,
        text,
        updatedAt,
      })),
    });
  } catch {
    res.status(500).json({ message: "Could not load reviews" });
  }
}
export async function saveReview(req, res) {
  const { userId, rating, text } = req.body;
  const { productId } = req.params;
  if (
    !/^(?:as-[\w-]{1,150}|[a-f\d]{24})$/i.test(productId) ||
    !Number.isInteger(rating) ||
    rating < 1 ||
    rating > 5 ||
    typeof text !== "string" ||
    !text.trim() ||
    text.length > 1000
  )
    return res
      .status(400)
      .json({ message: "Choose 1–5 stars and write up to 1000 characters." });
  try {
    await Review.findOneAndUpdate(
      { productId, user: userId },
      { $set: { rating, text } },
      { runValidators: true, upsert: true },
    );
    return listReviews(req, res);
  } catch {
    res.status(500).json({ message: "Could not post your review" });
  }
}
