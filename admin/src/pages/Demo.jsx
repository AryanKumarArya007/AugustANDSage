import { Navigate, Route, Routes, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import List from "./List";
import { Editor } from "./Add";
import Orders from "./Orders";
import products from "../sampleProducts.json";

// Public catalogue snapshots and fictional orders only. Never request a staff token.
const day = 86400000;
const today = Date.now();
function sampleOrder(
  number,
  name,
  status,
  daysAgo,
  indexes,
  method,
  returnStatus,
) {
  const date = today - daysAgo * day;
  const items = indexes.map((index) => {
    const { name, price, image, sizes } = products[index];
    return { name, price, image, size: sizes[1] || sizes[0], quantity: 1 };
  });
  return {
    _id: "DEMO-" + number,
    date,
    status,
    items,
    paymentMethod: method,
    payment: method !== "COD" || status === "Delivered",
    amount: items.reduce((sum, item) => sum + item.price, 10),
    address: {
      firstName: name,
      lastName: "(sample)",
      city: ["Pune", "Delhi", "Mumbai", "Kochi"][number % 4],
      country: "India",
    },
    deliveredAt: status === "Delivered" ? date + 2 * day : null,
    cancelledAt: status === "Cancelled" ? date + 3600000 : null,
    cancelledBy: status === "Cancelled" ? "customer" : undefined,
    returns: returnStatus
      ? [
          {
            line: 0,
            status: returnStatus,
            requestedAt: date + 3 * day,
            conditionConfirmed: true,
          },
        ]
      : [],
  };
}

const orders = [
  sampleOrder(108, "Mira", "Packing", 0, [0, 4], "Razorpay"),
  sampleOrder(107, "Dev", "Shipped", 1, [1], "COD"),
  sampleOrder(106, "Anya", "Delivered", 4, [2, 6], "Stripe", "Requested"),
  sampleOrder(105, "Arun", "Order Placed", 0, [5], "COD"),
  sampleOrder(104, "Reva", "Out for delivery", 2, [3], "Stripe"),
  sampleOrder(103, "Kabir", "Cancelled", 3, [7], "COD"),
  sampleOrder(102, "Nisha", "Delivered", 6, [8], "Razorpay", "Approved"),
  sampleOrder(101, "Ishaan", "Delivered", 9, [11], "Stripe", "Refund recorded"),
].sort((a, b) => b.date - a.date);

function Preview() {
  const { id } = useParams();
  const product = id ? products.find((p) => p._id === id) : products[0];
  return product ? (
    <Editor key={product._id} product={product} readOnly />
  ) : (
    <Navigate to="/demo" replace />
  );
}

export default function Demo() {
  return (
    <>
      <Navbar demo />
      <div className="demo-strip">
        <strong>Read-only demo</strong> · Sample products and orders
      </div>
      <div className="shell demo-shell">
        <Sidebar demo />
        <main>
          <Routes>
            <Route index element={<List samples={products} />} />
            <Route path="products/:id" element={<Preview />} />
            <Route path="add" element={<Preview />} />
            <Route path="orders" element={<Orders samples={orders} />} />
            <Route path="*" element={<Navigate to="/demo" replace />} />
          </Routes>
        </main>
      </div>
    </>
  );
}
