import { useContext, useState, useEffect } from "react";
import { ShopContext } from "../context/ShopContext";
import { Link } from "react-router-dom";
import axios from "axios";
export default function Reviews({ productId }) {
  const { token, backendUrl } = useContext(ShopContext);
  const [message, setMessage] = useState("");
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState(false);
  const [rating, setRating] = useState(0);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const url = backendUrl + "/api/product/" + productId + "/reviews";
  useEffect(() => {
    if (!backendUrl) return;
    const controller = new AbortController();
    axios
      .get(url, { signal: controller.signal })
      .then(({ data }) => setReviews(data.reviews))
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      });
    return () => controller.abort();
  }, [url, backendUrl]);
  const average = reviews.length
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : 0;
  async function submit(e) {
    e.preventDefault();
    if (!rating || !text.trim())
      return setMessage("Choose stars and add a comment");
    setMessage("");
    setBusy(true);
    try {
      const { data } = await axios.post(
        url,
        { rating, text },
        { headers: { token } },
      );
      if (!data.success) return setMessage(data.message);
      setReviews(data.reviews);
      setError(false);
      setRating(0);
      setText("");
    } catch (e) {
      setMessage(e.response?.data.message || "Could not save review");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section>
      <h2 className="font-bold text-lg">Customer reviews</h2>
      {error ? (
        <p>Reviews unavailable</p>
      ) : average ? (
        <div className="flex items-center gap-3">
          <span className="relative text-stone-300 text-xl" aria-hidden="true">
            ★★★★★
            <span
              className="absolute inset-0 overflow-hidden text-black"
              style={{ width: average * 20 + "%" }}
            >
              ★★★★★
            </span>
          </span>
          {average.toFixed(1)} / 5 ({reviews.length})
        </div>
      ) : (
        <p>No reviews yet</p>
      )}
      {token ? (
        <form onSubmit={submit} className="my-4">
          <p>Write or replace your review</p>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              type="button"
              aria-label={n + " stars"}
              aria-pressed={rating === n}
              className="text-2xl pr-2"
              key={n}
              onClick={() => setRating(n)}
            >
              {n <= rating ? "★" : "☆"}
            </button>
          ))}
          <textarea
            className="w-full bg-transparent border border-stone-400 p-3 my-2"
            required
            maxLength={1000}
            placeholder="How was the fit and feel?"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          {message && (
            <p role="status" className="my-3 text-sm text-red-800">
              {message}
            </p>
          )}
          <button disabled={busy} className="btn">
            <span>Save review</span>
          </button>
        </form>
      ) : (
        <Link
          className="underline"
          to="/login"
          state={{ from: "/product/" + productId }}
        >
          Sign in to review
        </Link>
      )}
      {reviews.map((r) => (
        <article className="border-t py-4 mt-3 break-words" key={r._id}>
          <strong>{r.name}</strong> · {"★".repeat(r.rating)} ·{" "}
          {new Date(r.updatedAt).toLocaleDateString("en-IN")}
          <p>{r.text}</p>
        </article>
      ))}
    </section>
  );
}
