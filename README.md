<h1 align="center">August &amp; Sage</h1>

<p align="center">
  An online fashion store for everyday dressing, built with React, Express, Node.js and MongoDB.
</p>

<p align="center">
  <a href="https://august-frontend2.vercel.app/"><strong>Explore the live store →</strong></a>
</p>

![August & Sage homepage with a model in a black belted coat against the oversized wordmark](docs/screenshots/home.jpg)

## From the collection to the bag

Browse **Men**, **Women**, **Kids** and **Accessories**. Narrow the collection by category, compare prices in rupees, or save a piece to your wishlist. Open a garment to see how it falls from different angles, check the size guide and read customer reviews.

<p align="center">
  <img src="docs/screenshots/dresses.jpg" width="32%" alt="Women's dresses filtered by category on mobile">
  <img src="docs/screenshots/velvet.jpg" width="32%" alt="Four views of the lace-trimmed velvet dress">
  <img src="docs/screenshots/bag.jpg" width="32%" alt="The selected dress in the shopping bag with size, shipping and total in rupees">
</p>

## After checkout

Customers can save delivery addresses, track orders and request a return from **My Orders** within seven days of delivery. Items must be unworn and unwashed, with the original tags attached.

The admin dashboard lets the store team manage products, update delivery status and review returns per item. Staff record refunds after processing them separately.

## Inside the project

| App | Built with | What it handles |
| --- | --- | --- |
| [Storefront](frontend/) | React, Vite, Tailwind CSS | Collections, product galleries, reviews, accounts and checkout |
| [Admin dashboard](admin/) | React, Vite, Tailwind CSS | Product listings, orders and return decisions |
| [API](backend/) | Node.js, Express, MongoDB, Mongoose | Authentication, carts, orders, Cloudinary uploads and payment integrations |

Checkout supports cash on delivery, Stripe and Razorpay.

<details>
<summary><strong>Run locally</strong></summary>

Install Node.js and npm. From the repository root, install each app’s dependencies.

```sh
npm ci --prefix backend
npm ci --prefix frontend
npm ci --prefix admin
```

Create a `.env` file in each app directory. Use test credentials for payments and keep secrets in the backend.

| File | Variables |
| --- | --- |
| `backend/.env` | `PORT=4000`, `MONGODB_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` |
| Same backend file, image uploads | `CLOUDINARY_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_SECRET_KEY` |
| Same backend file, payments | `STRIPE_SECRET_KEY`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` |
| `frontend/.env` | `VITE_BACKEND_URL=http://localhost:4000`, `VITE_RAZORPAY_KEY_ID` |
| `admin/.env` | `VITE_BACKEND_URL=http://localhost:4000` |

Use a MongoDB base URI such as `mongodb://127.0.0.1:27017`. The API appends `/e-commerce`.

Start each process in a separate terminal from the repository root.

```sh
npm start --prefix backend
npm run dev --prefix frontend
npm run dev --prefix admin
```

Open the local URLs printed by Vite. Run the catalogue and returns tests with the Node.js test runner.

```sh
node --test frontend/tests/catalog.test.mjs backend/tests/returns.test.js
```

</details>
