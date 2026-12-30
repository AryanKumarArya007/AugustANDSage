import { useState, useContext } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { ShopContext } from "../context/ShopContext";
import EditorialPage from "../components/EditorialPage";
import axios from "axios";

export default function Login() {
  const [message, setMessage] = useState("");
  const [joining, setJoining] = useState(false);
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  const { token, signIn, backendUrl } = useContext(ShopContext);
  const location = useLocation();
  if (token)
    return <Navigate to={location.state?.from || "/account"} replace />;
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    const details = Object.fromEntries(new FormData(e.currentTarget));
    details.email = details.email.trim();
    if (joining) {
      details.name = details.name.trim();
      if (!details.name) return setMessage("Enter your name");
    }
    setMessage("");
    setBusy(true);
    try {
      const { data } = await axios.post(
        backendUrl + "/api/user/" + (joining ? "register" : "login"),
        details,
      );
      if (!data.success) return setMessage(data.message);
      await signIn(data.token);
    } catch {
      setMessage("Could not reach the store. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <EditorialPage
      image={joining ? "overcoat" : "season"}
      objectPosition={joining ? "50% 14%" : undefined}
      alt={
        joining
          ? "A woman in sunglasses and a long overcoat on a stone street"
          : "Monochrome portrait in an open collar shirt"
      }
      kicker="August & Sage / Account"
      title={
        joining ? (
          <>Join us.</>
        ) : (
          <>
            Welcome
            <br />
            back.
          </>
        )
      }
    >
      <p>
        {joining
          ? "Create your account to save favourites, addresses and orders."
          : "Sign in to see your wishlist and track your orders."}
      </p>
      <form
        className="access-form"
        onSubmit={submit}
        key={joining ? "register" : "login"}
      >
        {joining && (
          <label>
            Full name
            <input autoComplete="name" name="name" required maxLength={80} />
          </label>
        )}
        <label>
          Email address
          <input type="email" autoComplete="email" name="email" required />
        </label>
        <div className="password-field">
          <label>
            Password
            <input
              type={show ? "text" : "password"}
              autoComplete={joining ? "new-password" : "current-password"}
              name="password"
              minLength={joining ? 8 : undefined}
              placeholder={joining ? "At least 8 characters" : ""}
              required
            />
          </label>
          <button
            type="button"
            aria-pressed={show}
            onClick={() => setShow(!show)}
          >
            {show ? "Hide" : "Show"}
          </button>
        </div>
        {message && (
          <p role="status" className="my-3 text-sm text-red-800">
            {message}
          </p>
        )}
        <button className="btn" disabled={busy}>
          <span>
            {busy ? "Please wait…" : joining ? "Create account" : "Sign in"}
          </span>
        </button>
      </form>
      <div className="access-links">
        {joining ? "Already a member?" : "New here?"}{" "}
        <button
          disabled={busy}
          onClick={() => {
            setMessage("");
            setJoining(!joining);
            setShow(false);
          }}
        >
          {joining ? "Sign in" : "Create account"}
        </button>
        <Link to={joining ? "/privacy-policy" : "/contact"}>
          {joining ? "Privacy policy" : "Need help?"}
        </Link>
      </div>
    </EditorialPage>
  );
}
