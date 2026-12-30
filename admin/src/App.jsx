import { useState, useEffect } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Add from "./pages/Add";
import List from "./pages/List";
import Orders from "./pages/Orders";
import Login from "./components/Login";

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  const [token, setToken] = useState(() => localStorage.getItem("token") || "");
  function session(value) {
    if (value) localStorage.setItem("token", value);
    else localStorage.removeItem("token");
    setToken(value);
  }
  if (!token) return <Login setToken={session} />;
  return (
    <>
      <Navbar setToken={session} />
      <div className="shell">
        <Sidebar />
        <main>
          <Routes>
            <Route path="/list" element={<List token={token} />} />
            <Route path="/add" element={<Add key="add" token={token} />} />
            <Route
              path="/edit/:id"
              element={<Add key="edit" token={token} />}
            />
            <Route path="/orders" element={<Orders token={token} />} />
            <Route path="*" element={<Navigate replace to="/list" />} />
          </Routes>
        </main>
      </div>
    </>
  );
}
