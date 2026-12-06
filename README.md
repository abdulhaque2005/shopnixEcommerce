<p align="center">
  <img src="./public/shopnix-mark.svg" alt="Shopnix logo" width="96" />
</p>

<h1 align="center">Shopnix</h1>

<p align="center">
  A polished pink-and-white storefront with a MongoDB-powered catalog, secure accounts,
  checkout with Cash on Delivery and demo UPI/card choices, order tracking, and admin tools.
</p>

<p align="center">
  <strong>Next.js 16 · TypeScript · MongoDB · Mongoose · Auth.js</strong>
</p>

---

## What is Shopnix?

Shopnix is a full-stack e-commerce application built with the Next.js App Router. Shoppers can browse products, manage a cart, create an account, place and track orders, and leave reviews after a verified delivery. Administrators can manage products and orders from a protected dashboard.

## Features

- **Storefront:** Product catalog, categories, product details, search, sorting, and responsive layouts.
- **Accounts:** Email/password registration and sign-in with bcrypt password hashing; optional Google sign-in.
- **Cart:** Guest cart support, account cart persistence, and cart merging after sign-in.
- **Checkout:** Server-validated delivery details, optional browser geolocation, Cash on Delivery, and demo-only UPI/card selections.
- **Orders:** Order history, detail and confirmation pages, status timelines, and permitted cancellation or return requests.
- **Inventory:** Prices and stock are checked against MongoDB when orders are placed. Stock updates and order placement use MongoDB transactions.
- **Reviews:** Only customers with a delivered order can submit a product review. Reviewers can manage their own reviews.
- **Admin:** Protected product and order management, stock indicators, and revenue summaries.
- **Branding:** Shopnix logo and a consistent pink-and-white visual identity.

## Technology

| Area | Tools |
| --- | --- |
| Application | Next.js 16 App Router, React 19, TypeScript |
| Styling | Tailwind CSS 4 |
| Data | MongoDB, Mongoose |
| Authentication | Auth.js, Credentials, optional Google OAuth |
| Validation and forms | Zod, React Hook Form |
| Client state | Zustand |

## Get started

### Requirements

- Node.js 20.9 or newer
- npm
- MongoDB configured as a **replica set** (MongoDB Atlas works)

> Shopnix uses transactions for inventory and order updates. A standalone local MongoDB server does not support these transactions; use Atlas or a local replica set.

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create `.env.local` from `.env.example`.

PowerShell:

```powershell
Copy-Item .env.example .env.local
```

Then set the values:

```dotenv
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>/<database>
AUTH_SECRET=<generated-secret>

# Optional: enable Google sign-in
AUTH_GOOGLE_ID=
AUTH_GOOGLE_SECRET=

# Optional: create or update an admin account when seeding
ADMIN_EMAIL=
ADMIN_PASSWORD=
```

Generate a secret with Node.js:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

For Google sign-in, configure the OAuth callback URL as:

```text
http://localhost:3000/api/auth/callback/google
```

Use your production domain instead of `localhost` after deployment. Google sign-in is optional; the credentials flow works without it.

### 3. Seed the catalog

```bash
npm run seed
```

The seed script imports the public DummyJSON product catalog into MongoDB and needs internet access. To seed an administrator too, set `ADMIN_EMAIL` and `ADMIN_PASSWORD` before running the command. Seeding again with those values updates that account's password.

### 4. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Available commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Run the production build |
| `npm run lint` | Run ESLint |
| `npm run seed` | Import products and optionally configure the admin account |

## Order lifecycle

Order transitions are enforced by the server. Users can cancel eligible orders and request a return within seven days of delivery; administrators manage fulfillment and return decisions.

| Current status | Allowed next status | Who can act |
| --- | --- | --- |
| `PENDING` | `CONFIRMED`, `REJECTED`, `CANCELLED` | Admin; user can cancel |
| `CONFIRMED` | `SHIPPED`, `REJECTED`, `CANCELLED` | Admin; user can cancel |
| `SHIPPED` | `DELIVERED` | Admin |
| `DELIVERED` | `RETURN_REQUESTED` | User, within 7 days |
| `RETURN_REQUESTED` | `RETURNED`, `RETURN_REJECTED` | Admin |
| `CANCELLED`, `REJECTED`, `RETURNED`, `RETURN_REJECTED` | — | Terminal |

Stock is deducted during order placement and restored on cancellation, rejection, or an approved return. The revenue ledger records sales when an order is delivered and refunds when a return is approved.

## API overview

| Endpoint | Purpose |
| --- | --- |
| `POST /api/auth/register` | Register an account |
| `/api/auth/[...nextauth]` | Auth.js sign-in and session endpoints |
| `/api/products` | Read the catalog; product mutations require an admin |
| `/api/products/[id]` | Read or manage an individual product |
| `/api/cart` | Read and update the signed-in user's cart |
| `/api/orders` | Read the user's orders and place a COD or demo UPI/card order |
| `/api/orders/[id]` | Read an owned order or request an allowed status change |
| `/api/products/[id]/reviews` | Read reviews or submit a verified-purchase review |
| `/api/reviews/[id]` | Update or delete the signed-in user's review |
| `/api/admin/stats` | Read admin-only order and revenue summaries |

Protected endpoints verify the server-side Auth.js session and current database role. Prices, stock, roles, and order ownership are never trusted from browser state.

## Payment and delivery notes

- UPI and card selections are demo-only: the form does not request a UPI PIN, OTP, full card number, or CVV. Demo identifiers stay in the browser and are not sent to the server or saved. No real payment is processed and no payment gateway is integrated.
- The browser can request the shopper's coordinates after permission is granted. The delivery address must still be entered manually; Shopnix does not currently reverse-geocode coordinates into an address.

## Project layout

```text
src/
├── app/
│   ├── admin/       Admin dashboard and management pages
│   ├── api/         Auth, catalog, cart, order, review, and admin endpoints
│   ├── orders/      Order history, details, and confirmation
│   └── (store)/     Storefront pages
├── components/      Shared UI and client interactions
├── lib/
│   ├── services/    Catalog, cart, order, review, and stats logic
│   └── validations/ Shared request and form schemas
└── models/          Mongoose schemas
scripts/
└── seed.ts          Catalog and optional admin seeding
```

## Security reminders

- Keep `.env.local` private and never commit credentials.
- Do not expose server secrets through `NEXT_PUBLIC_*` environment variables.
- Public registration always creates a regular user; configure the admin account through the seed environment variables.
- Checkout totals and inventory are calculated and enforced on the server.

## Troubleshooting

| Issue | What to check |
| --- | --- |
| MongoDB transaction or replica-set error | Use MongoDB Atlas or configure your local MongoDB as a replica set. |
| Database connection failure | Check `MONGODB_URI`, network access, and database credentials in `.env.local`. |
| Catalog is empty | Run `npm run seed` with a working MongoDB connection and internet access. |
| Admin pages are unavailable | Set `ADMIN_EMAIL` and `ADMIN_PASSWORD`, run the seed script, and sign in with that account. |
| Google sign-in is missing | Set both Google OAuth variables and configure the callback URL in the Google provider settings. |
