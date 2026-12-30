<h1 align="center">August &amp; Sage</h1>

<p align="center">
  An online fashion store for everyday dressing, built with React, Express, Node.js and MongoDB.
</p>

<p align="center">
  <a href="https://august-frontend2.vercel.app/"><strong>Shop August &amp; Sage</strong></a>
  &nbsp; · &nbsp;
  <a href="https://august-admin.vercel.app/"><strong>Admin Dashboard</strong></a>
  &nbsp; · &nbsp;
  <a href="https://august-admin.vercel.app/demo"><strong>Admin Dashboard Demo</strong></a>
</p>

![August & Sage homepage with a model in a black belted coat against the oversized wordmark](docs/screenshots/home.jpg)

## Features

- **Product discovery** — Search across four departments, filter by category and sort by price. Department and category filters live in the URL, so a collection can be shared directly.
- **Product details** — Compare multiple views of each garment, check sizing and fabric care, and read reviews with an average star rating.
- **Accounts and checkout** — Save favourites and addresses, manage cart quantities by size, and check out with Stripe, Razorpay or cash on delivery.
- **Order management** — Customers can track deliveries, cancel an entire order before dispatch and request a return for an individual item after delivery.

## Architecture

Two React apps share one Express API. The storefront and admin dashboard have separate interfaces, while the server handles access checks and order updates for both.

| Component | Responsibility |
| --- | --- |
| [Storefront](frontend/src/) | React Context combines the bundled catalogue with products fetched from the API and shares cart and account state across pages. |
| [Admin dashboard](admin/src/) | A separate React app sends product uploads, delivery updates and return decisions to admin-only routes. |
| [API](backend/) | Express routes use JWT middleware to check access. Controllers read and write MongoDB records through Mongoose, upload images to Cloudinary and handle payments through Stripe and Razorpay. |

For example, when a customer requests a return, the API checks order ownership and eligibility, then stores the request against the selected item in the order. Both apps read that same record, so the customer sees the admin’s decision in **My Orders**.

## Desktop

### Collection

![Men’s jackets in a four-column grid with category filters, price sorting and wishlist buttons](docs/screenshots/collection-desktop.jpg)

### Product details

![Green varsity jacket with four gallery views, size M selected and expandable product details](docs/screenshots/product-desktop.jpg)

## Mobile

<p align="center">
  <img src="docs/screenshots/dresses.jpg" width="32%" alt="Women's dresses filtered by category on mobile">
  <img src="docs/screenshots/velvet.jpg" width="32%" alt="Four views of the lace-trimmed velvet dress">
  <img src="docs/screenshots/bag.jpg" width="32%" alt="The selected dress in the shopping bag with size, shipping and total in rupees">
</p>

## Admin dashboard

[Explore the read-only demo](https://august-admin.vercel.app/demo) without signing in. Filter the catalogue, preview a product or open [Orders & returns](https://august-admin.vercel.app/demo/orders) and choose **Returns** to see requests at different stages. The demo uses a fixed product snapshot and fictional orders. It never calls the store API.

The [admin dashboard](https://august-admin.vercel.app/) gives store staff a separate workspace for merchandising and fulfilment. The Express API checks admin access on each protected request. The screenshots below use sample orders.

| Staff sign-in | Product catalogue |
| --- | --- |
| [![Admin login beside a black-and-white editorial portrait](docs/screenshots/admin-login.jpg)](docs/screenshots/admin-login.jpg) | [![Product dashboard with department and visibility filters, prices and editing controls](docs/screenshots/admin-products.jpg)](docs/screenshots/admin-products.jpg) |

### Add and edit products

Staff can search by product code, filter by department and spot listings that need photos. The editor brings pricing, gallery uploads, size charts, fabric composition, care and origin into one form. Archiving hides a product from the store while preserving its order history.

![Add product form with four gallery previews for a black fine-knit cardigan](docs/screenshots/admin-add.jpg)

### Orders and returns

Staff can find an order by customer, product or order number. Both the dashboard and **My Orders** use the same order record. The API checks the current status when saving a cancellation, so a shipping update and a cancellation cannot both succeed.

After delivery, staff review returns by item. For paid cancellations and approved returns, staff process refunds with the payment provider and record completion in the dashboard.

![Orders dashboard showing a packing order with a cancellation option and a delivered order with a return request](docs/screenshots/admin-orders.jpg)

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
| `frontend/.env` | `VITE_BACKEND_URL=http://localhost:4000` |
| `admin/.env` | `VITE_BACKEND_URL=http://localhost:4000`, `VITE_STOREFRONT_URL=http://localhost:5173` |

Use a MongoDB base URI such as `mongodb://127.0.0.1:27017`. The API appends `/e-commerce`.

Start each process in a separate terminal from the repository root.

```sh
npm start --prefix backend
npm run dev --prefix frontend
npm run dev --prefix admin
```

Open the local URLs printed by Vite. The dashboard reads the bundled products and their photos from the storefront, so keep both apps running. Set `VITE_STOREFRONT_URL` to the store origin when hosting the dashboard elsewhere. Run the catalogue, cart, cancellation and returns tests with the Node.js test runner.

```sh
node --test frontend/tests/*.test.mjs backend/tests/*.test.js
```

</details>

<details>
<summary>Configure Stripe and Razorpay</summary>

Set the keys in the **backend** Vercel project and redeploy it. Start with test keys. The storefront receives the public Razorpay key ID with each new order. No payment keys are needed in the frontend. Checkout reads the deployed store catalogue and applies current MongoDB prices and archives.

| Provider | Backend variables | Webhook destination and events |
| --- | --- | --- |
| Stripe | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | `https://august-backend.vercel.app/api/orders/webhooks/stripe` for `checkout.session.completed` and `checkout.session.async_payment_succeeded` |
| Razorpay | `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | `https://august-backend.vercel.app/api/orders/webhooks/razorpay` for `payment.captured` |

1. Register the endpoints in the provider dashboards. Copy Stripe’s endpoint signing secret and set a separate matching webhook secret in Razorpay and Vercel. Enable automatic capture in Razorpay.
2. Run test checkouts and confirm each order appears once as paid. Check webhook delivery in each dashboard. Signed webhooks let the backend confirm payments even when a shopper closes the tab. **My Orders** also rechecks the last three pending attempts from the previous 72 hours.
3. Once the merchant accounts are activated, configure the live endpoints, replace test credentials and webhook secrets with their live equivalents in Production, then redeploy. Keep test and live data separate.

See [Stripe Checkout fulfilment](https://docs.stripe.com/checkout/fulfillment), [Razorpay Checkout](https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/integration-steps/) and [Razorpay webhook validation](https://razorpay.com/docs/webhooks/validate-test/).

</details>
