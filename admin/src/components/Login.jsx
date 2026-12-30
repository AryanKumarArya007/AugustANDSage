import { Link } from "react-router-dom";
import { useState } from "react";
import { assets } from "../assets/assets";
import { post, store } from "../api";
export default function Login({ setToken }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function login(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const { token } = await post(
        "user/admin",
        undefined,
        Object.fromEntries(new FormData(e.currentTarget)),
      );
      setToken(token);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="access">
      <img className="portrait" src={store + "/editorial/season.webp"} alt="" />
      <form onSubmit={login} className="grid gap-5">
        <img width="126" src={assets.company_logo2} alt="August & Sage" />
        <p className="label mt-5">Store admin</p>
        <h1>Sign in</h1>
        <label>
          Email address
          <input name="email" type="email" required autoComplete="email" />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            required
            autoComplete="current-password"
          />
        </label>
        {error && <p role="status">{error}</p>}
        <button disabled={busy} className="btn">
          {busy ? "Signing in…" : "Sign in"}
        </button>
        <div className="demo-entry">
          <Link to="/demo" className="btn">
            Explore Demo <span aria-hidden="true">→</span>
          </Link>
          <p className="muted">
            Read-only access with sample orders. No sign-in needed.
          </p>
        </div>
      </form>
    </main>
  );
}
