import { Link } from "react-router-dom";
import { assets } from "../assets/assets";
import { store } from "../api";
export default function Navbar({ setToken, demo = false }) {
  return (
    <header className="mast">
      <Link to={demo ? "/demo" : "/list"}>
        <img width="112" src={assets.company_logo2} alt="August & Sage" />
      </Link>
      <div className="flex gap-5 items-center">
        <a href={store} target="_blank" rel="noreferrer">
          View store ↗
        </a>
        {demo ? (
          <Link to="/">Exit demo</Link>
        ) : (
          <button onClick={() => setToken("")}>Sign out</button>
        )}
      </div>
    </header>
  );
}
