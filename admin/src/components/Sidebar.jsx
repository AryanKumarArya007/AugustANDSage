import { NavLink } from "react-router-dom";
export default function Sidebar() {
  return (
    <nav>
      <p className="label">Store admin</p>
      <NavLink to="/list">Products</NavLink>
      <NavLink to="/add">Add product</NavLink>
      <NavLink to="/orders">Orders & returns</NavLink>
    </nav>
  );
}
