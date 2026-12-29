import { assets } from "../assets/assets";
import { Link } from "react-router-dom";
export default function Footer() {
  return (
    <footer className="border-t border-black/15">
      <div className="wrap">
        <div className="cols">
          <div>
            <Link className="brand-logo" to="/">
              <img src={assets.company_logo2} alt="August &amp; Sage" />
            </Link>
          </div>
          <div>
            <h4>Shop</h4>
            <Link to="/collection">Collection</Link>
            <Link to="/cart">Shopping bag</Link>
          </div>
          <div>
            <h4>Account</h4>
            <Link to="/account">My account</Link>
            <Link to="/orders">My orders</Link>
          </div>
          <div>
            <h4>Information</h4>
            <Link to="/about">About us</Link>
            <Link to="/contact">Contact</Link>
            <Link to="/privacy-policy">Privacy policy</Link>
          </div>
        </div>
        <div className="legal">
          © {new Date().getFullYear()} August &amp; Sage{" "}
          <span>India · INR</span>
        </div>
      </div>
    </footer>
  );
}
