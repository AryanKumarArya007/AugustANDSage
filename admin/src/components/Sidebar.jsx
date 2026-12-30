import { NavLink } from "react-router-dom";
export default function Sidebar({ demo = false }) {
  return (
    <nav>
      <p className="label">{demo ? "Dashboard demo" : "Store admin"}</p>
      <NavLink to={demo ? "/demo" : "/list"} end>
        Products
      </NavLink>
      <NavLink to={demo ? "/demo/add" : "/add"}>
        {demo ? "Editor preview" : "Add product"}
      </NavLink>
      <NavLink to={demo ? "/demo/orders" : "/orders"}>Orders & returns</NavLink>
    </nav>
  );
}
