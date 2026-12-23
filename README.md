# Mini Store

A small but complete online shop: customers browse products, fill a cart, pay with Stripe and
follow their orders; admins manage products, orders and users. Built for the
_E-Commerce Mini Store – Developer Assessment Task_.

|                     |                                                                                                                   |
| ------------------- | ----------------------------------------------------------------------------------------------------------------- |
| **Live demo**       | <https://mini-store-3tt6.onrender.com> (free hosting: the first visit can take up to a minute to wake the server) |
| **API reference**   | [docs/openapi.yaml](docs/openapi.yaml), also served by the API at `/api/docs`                                     |
| **Database schema** | [docs/data-model.md](docs/data-model.md) (ER diagram)                                                             |
| **Deployment**      | [docs/deployment.md](docs/deployment.md)                                                                          |

## Contents

1. [What is built](#what-is-built)
2. [Tech stack](#tech-stack)
3. [Run it locally](#run-it-locally)
4. [Environment variables](#environment-variables)
5. [Seed data and demo accounts](#seed-data-and-demo-accounts)
6. [Stripe test mode](#stripe-test-mode)
7. [Run with Docker](#run-with-docker)
8. [Tests and CI](#tests-and-ci)
9. [Project structure](#project-structure)
10. [Architecture overview](#architecture-overview)
11. [Design decisions](#design-decisions)
12. [Performance](#performance)
13. [Known limitations](#known-limitations)
14. [With more time](#with-more-time)

## What is built

| Area          | What it does                                                                                                                                                                         |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Auth**      | Register, log in, log out. 15-minute access token, refresh token in an httpOnly cookie that is replaced on every use. Profile, address, change password. Admin can deactivate users. |
| **Catalogue** | Search, filters (category, price range, rating, in stock), sorting and pagination, all kept in the URL. Product page with gallery, stock status, related products and reviews.       |
| **Cart**      | Saved on the server for signed-in users, in the browser for guests, and merged on login. Prices and totals always come from the server.                                              |
| **Checkout**  | Three steps: address, review, payment. Stock is reserved inside a MongoDB transaction, so the last unit can only be sold once.                                                       |
| **Payments**  | Stripe Payment Intents (test mode). A signature-checked, idempotent webhook marks the order paid. Unpaid orders are cancelled after 30 minutes and their stock is released.          |
| **Orders**    | History and detail pages. A customer can cancel while the order is pending or paid; stock is restored and a paid order is refunded.                                                  |
| **Reviews**   | Only for customers whose order with that product was delivered, one per product. Average rating and count stay in sync on create, edit and delete.                                   |
| **Admin**     | Dashboard (revenue, orders today, top 5 products, low stock, revenue chart), product table with inline stock editing and image upload, order table with filters, user table.         |

Bonus items done: **automated tests** (API and React), **Docker Compose**, **GitHub Actions CI**.

## Tech stack

| Part    | Choices                                                                                                                              |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| API     | Node 20+, Express 4, MongoDB with Mongoose 9, Zod, JWT, bcrypt, Stripe, Cloudinary, pino, node-cron                                  |
| Client  | React 18, Vite, React Router 7, TanStack Query (server state), Zustand (client state), React Hook Form + Zod, Tailwind CSS, Recharts |
| Tests   | Jest + Supertest with an in-memory MongoDB replica set; Vitest + React Testing Library                                               |
| Tooling | ESLint, Prettier, Docker Compose, GitHub Actions                                                                                     |

Both apps are plain JavaScript (ES modules).

## Run it locally

You need **Node 20 or newer**. MongoDB does not have to be installed: `npm run db:dev` downloads
and starts one for you.

```bash
# 1. The database: a local MongoDB replica set (keep this terminal open)
cd server
npm install
npm run db:dev

# 2. The API (second terminal)
cd server
cp .env.example .env        # then fill it in: see "Environment variables"
npm run seed                # demo data: users, 3 categories, 36 products, orders, reviews
npm run dev                 # http://localhost:4000/api/health

# 3. The store (third terminal)
cd client
npm install
cp .env.example .env        # add the Stripe publishable key
npm run dev                 # http://localhost:5173
```

Open <http://localhost:5173>. To take a payment locally you also need the Stripe CLI running:
see [Stripe test mode](#stripe-test-mode).

**Other ways to get a database.** Orders use transactions, and MongoDB only allows those on a
replica set, so a plain standalone `mongod` will not work. Besides `npm run db:dev` you can use:

- a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster: put its connection string in `MONGODB_URI`;
- the MongoDB container of this project: `docker compose up mongo`, after adding
  `ports: ['27017:27017']` to the `mongo` service, with
  `MONGODB_URI=mongodb://127.0.0.1:27017/mini-store?directConnection=true`.

## Environment variables

Each app has a `.env.example` with a comment on every value. The real `.env` files are in
`.gitignore`; no secret is committed.

**`server/.env`**: the API checks these when it starts and stops with a clear message if one is
missing or malformed.

| Variable                                                               | What it is                                                                                         |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `NODE_ENV`, `PORT`, `LOG_LEVEL`                                        | Runtime settings. Defaults: `development`, `4000`, `info`.                                         |
| `MONGODB_URI`                                                          | Connection string of a MongoDB **replica set**.                                                    |
| `CLIENT_ORIGINS`                                                       | Comma-separated list of the URLs the store is opened at (CORS allow-list).                         |
| `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`                              | Two different random strings of at least 32 characters.                                            |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`                           | Stripe test-mode secret key and webhook signing secret.                                            |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Cloudinary account for product image uploads.                                                      |
| `CLIENT_DIST_DIR`                                                      | Optional. Folder of the built client; when set, the API serves the store too (single-URL deploys). |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, `SEED_CUSTOMER_PASSWORD`    | Only read by `npm run seed`: login details of the accounts it creates.                             |

Generate a JWT secret with
`node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.

> Without real Stripe and Cloudinary values you can still browse, register and use the cart: put
> any placeholder text in those variables. Paying and uploading images need the real keys.

**`client/.env`**

| Variable                      | What it is                                                                                     |
| ----------------------------- | ---------------------------------------------------------------------------------------------- |
| `VITE_STRIPE_PUBLISHABLE_KEY` | Stripe test-mode publishable key (`pk_test_…`).                                                |
| `VITE_API_URL`                | Keep `/api`. The app always calls its own origin, and the host forwards `/api` to the API.     |
| `DEV_API_TARGET`              | Development only: where the Vite dev server forwards `/api` (default `http://localhost:4000`). |

## Seed data and demo accounts

```bash
cd server
npm run seed
```

The seed **empties the database** and then creates 4 users, 3 categories, 36 products, 15 orders
in every status and 16 reviews, so every page has something to show.

| Role     | Email                                                                 | Password                      |
| -------- | --------------------------------------------------------------------- | ----------------------------- |
| Admin    | `admin@ministore.dev` (or your `SEED_ADMIN_EMAIL`)                    | your `SEED_ADMIN_PASSWORD`    |
| Customer | `customer@ministore.dev`, `aarav@ministore.dev`, `maya@ministore.dev` | your `SEED_CUSTOMER_PASSWORD` |

The passwords come from `server/.env`, so none is stored in the repository.
`customer@ministore.dev` has delivered orders, which makes it the account to try reviews with.

The [live demo](https://mini-store-3tt6.onrender.com) has the same accounts. Their passwords are
sent together with the submission instead of being published here; anyone can also register a
new customer account there.

## Stripe test mode

1. Copy the test keys from <https://dashboard.stripe.com/test/apikeys>: the secret key goes to
   `STRIPE_SECRET_KEY` in `server/.env`, the publishable key to `VITE_STRIPE_PUBLISHABLE_KEY` in
   `client/.env`.
2. Forward Stripe's webhooks to your machine with the [Stripe CLI](https://docs.stripe.com/stripe-cli):

   ```bash
   stripe listen --forward-to localhost:4000/api/payments/webhook
   ```

   It prints a signing secret (`whsec_…`): put it in `STRIPE_WEBHOOK_SECRET` and restart the API.
   Without this step a payment goes through at Stripe but the order stays "pending", because only
   the webhook is trusted to mark an order as paid.

3. Pay with a test card (any future expiry date, any CVC, any postcode):

   | Card number           | Result                                         |
   | --------------------- | ---------------------------------------------- |
   | `4242 4242 4242 4242` | Payment succeeds                               |
   | `4000 0025 0000 3155` | Asks for 3D Secure confirmation, then succeeds |
   | `4000 0000 0000 9995` | Declined: insufficient funds                   |
   | `4000 0000 0000 0002` | Declined                                       |

   After a declined card the order page offers **Pay now** to try again with the same order.

## Run with Docker

Runs MongoDB (as a single-node replica set), the API and the store behind nginx.

```bash
cp server/.env.example server/.env      # fill in the secrets
cp client/.env.example client/.env      # add the Stripe publishable key
docker compose --env-file client/.env up --build

# first run only, in another terminal: load the demo data
docker compose run --rm api npm run seed
```

- Store: <http://localhost:8080>
- API reference: <http://localhost:8080/api/docs>
- For payments: `stripe listen --forward-to localhost:4000/api/payments/webhook`

> **Not run on the development machine** (it has no Docker), so treat this setup as reviewed but
> untested. The API container runs with `NODE_ENV=production`, which makes the refresh cookie
> `Secure`: Chrome and Firefox accept that on `http://localhost`, Safari does not.

## Tests and CI

```bash
cd server && npm test       # 59 tests: Jest + Supertest against an in-memory replica set
cd client && npm test       # 46 tests: Vitest + React Testing Library
npm run lint                # in either folder
```

What the tests cover:

- **Stock consistency:** two customers order the last unit at the same moment; exactly one order
  is created, the other gets `409`, and the stock ends at 0 (`server/tests/orders.test.js`).
- **Auth:** registration, login, refresh-token rotation, rejection of a reused refresh token,
  deactivated users, role checks.
- **Payments:** webhook signature check, the same event delivered twice, payment for an order that
  was cancelled in the meantime, expiry of unpaid orders.
- **Cart, reviews:** stock limits, server-side totals, guest-cart merge, a deleted product leaving
  the cart, who may review, rating maths.
- **Client:** the cart page (empty, totals, stock limit, optimistic update and its rollback), the
  API client's refresh-once-and-retry logic, the URL filters and the dollars-to-cents conversion.

GitHub Actions ([.github/workflows/ci.yml](.github/workflows/ci.yml)) runs lint and tests for
both apps, and a production build of the client, on every pull request and every push to `main`.

## Project structure

```text
├── server/                  The REST API
│   ├── src/
│   │   ├── routes/          URL → middleware → controller, one file per feature
│   │   ├── controllers/     Thin: read the request, call a service, send the response
│   │   ├── services/        All business rules and database work
│   │   ├── models/          Mongoose schemas and indexes
│   │   ├── validators/      Zod schemas for body, query and params
│   │   ├── middlewares/     authenticate, authorize, validate, rate limits, error handler
│   │   ├── utils/           ApiError, asyncHandler, tokens, withTransaction, ...
│   │   ├── config/          env (validated at startup), database, logger, constants
│   │   ├── jobs/            Cron job that cancels unpaid orders
│   │   ├── seed/            Demo data
│   │   ├── app.js           The Express app (used by tests without a network port)
│   │   └── server.js        Starts the app: database, cron job, HTTP server
│   └── tests/               One file per feature, plus helpers
├── client/                  The React app
│   └── src/
│       ├── app/             Providers, routes (all lazy-loaded), error boundary
│       ├── features/        One folder per feature: auth, products, cart, checkout,
│       │                    orders, reviews, admin, home. Each has its own
│       │                    api.js, hooks.js, components/ and pages/
│       ├── components/ui/   Shared building blocks: Button, Input, Table, Pagination, ...
│       ├── components/      layout/ (header, footer, admin frame) and forms/
│       ├── stores/          Zustand: signed-in user and UI flags
│       ├── hooks/           Small reusable hooks
│       └── lib/             API client, query client, formatting, money, validation
├── docs/                    OpenAPI reference, data model, deployment guide
├── docker-compose.yml
└── .github/workflows/ci.yml
```

A good first read on each side: `server/src/services/order.service.js` and
`client/src/features/cart/`.

## Architecture overview

### One request through the API

```text
route  →  rate limit (auth only)  →  authenticate  →  authorize  →  validate  →  controller  →  service  →  model
                                                                                      │
                                                         any error  →  central error handler
```

- **Controllers stay thin.** They never touch the database; a service does the work and throws an
  `ApiError` when a rule is broken.
- **Everything is validated.** Body, query and params pass through a Zod schema, and controllers
  only see the parsed result.
- **One response shape.** Success: `{ success: true, data, pagination? }`. Failure:
  `{ success: false, message, errors? }`, produced in one place (`errorHandler.js`).
- **Security middleware:** helmet, a CORS allow-list, a rate limit on the auth routes,
  `express-mongo-sanitize`, and a raw-body parser on the webhook route only, which the signature
  check needs.

### Signing in

- The **access token** (JWT, 15 minutes) is returned in the response body and kept in memory by the
  client. It is never written to `localStorage`.
- The **refresh token** lives in an `httpOnly`, `SameSite=Strict` cookie that is only sent to
  `/api/auth`. The database stores a SHA-256 hash of it, not the token.
- Every refresh **replaces** the token. If an old one is presented again, the session is ended:
  that is the sign of a stolen token.
- On the client, one Axios instance adds the access token to requests. On a `401` it refreshes
  **once**, repeats the request, and shares that single refresh between requests that failed
  together (and between browser tabs).

### Placing an order without overselling

`placeOrder` in `order.service.js` runs in one MongoDB transaction:

1. For each cart line, decrement the stock **only if enough is left**
   (`findOneAndUpdate({ _id, stock: { $gte: quantity } }, { $inc: { stock: -quantity } })`).
2. If any line cannot be decremented, the transaction is aborted and the customer gets a `409`
   naming the product.
3. Otherwise the order is created with a **snapshot** of each name, price and image, and the cart
   is emptied.

Because the check and the decrement are a single atomic update, two buyers of the last unit
cannot both pass it. Cancelling an order uses the same idea in reverse: the status change is a
conditional update, so stock can never be given back twice.

### Paying

```text
Checkout page ──► POST /orders ─────────────────► order "pending", stock reserved
Payment page  ──► POST /orders/:id/payment-intent ► Stripe PaymentIntent (amount from the order)
Stripe form   ──► card details go straight to Stripe
Stripe        ──► POST /payments/webhook ────────► signature checked ► order "paid"
Result page   ──► polls the order until it is paid, or explains what happened
```

- The browser never tells the API that a payment succeeded. Only the signed webhook does.
- Each webhook event id is stored under a unique index, so a repeated delivery does nothing.
- A cron job cancels orders that stay unpaid for 30 minutes and puts their items back in stock.
  If a payment still arrives for such an order, it is refunded.

### State on the client

| Kind of state                                   | Where it lives        |
| ----------------------------------------------- | --------------------- |
| Data from the API (products, cart, orders, ...) | TanStack Query        |
| Signed-in user, access token, cart drawer       | Zustand               |
| Filters, sorting, page number                   | The URL query string  |
| Form fields                                     | React Hook Form + Zod |

The cart has two homes (server for users, `localStorage` for guests) behind one small interface,
`features/cart/cartSource.js`, so no component needs to know which one is in use.

## Design decisions

- **Money is integer cents everywhere** (`1999` = $19.99) in the database, the API and the client's
  calculations. It is formatted with `Intl.NumberFormat` only when shown, and converted from typed
  dollars without floating point (`lib/money.js`).
- **The server owns every price.** The client sends product ids and quantities; subtotal, shipping
  and total are computed by `pricing.service.js` for carts, guest carts and orders alike.
- **Payment Intents on a separate payment page.** The order exists before the payment, so a failed
  or abandoned payment can be retried for the same order instead of creating a new one.
- **Order lines are snapshots.** Later price changes or product deletions never alter past orders.
- **Soft delete for products.** Old orders and reviews keep pointing at a product that still exists.
- **Rating average and count are stored on the product** and recalculated from the reviews in the
  same transaction as each review change. Listing and sorting by rating need no aggregation.
- **One origin for the app and the API.** The client always calls `/api`; Vite (development),
  nginx (Docker) or the API itself (single-service deploy) puts both behind one address. That is
  what lets the refresh cookie be `SameSite=Strict`, with no CSRF token needed.
- **Feature folders on the client.** Everything about, say, reviews is in `features/reviews/`;
  only truly shared pieces are in `components/ui`, `hooks` and `lib`.
- **Optimistic cart quantities.** The number changes at once; if the API refuses (for example
  not enough stock), the previous cart is restored and a toast explains why.
- **No test doubles for MongoDB.** API tests run against a real in-memory replica set, because the
  behaviour that matters most here (transactions, unique indexes) cannot be mocked honestly.
- **Local database without Docker.** `npm run db:dev` gives every developer a replica set with one
  command.

## Performance

- **Code splitting:** every page is a `React.lazy` route. The main bundle is **about 107 kB gzipped**
  (limit in the brief: about 250 kB). Stripe.js loads only on the payment page and the chart
  library only on the admin dashboard.
- **Images:** lazy-loaded with fixed dimensions (no layout shift); the first row of the grid is
  fetched eagerly with high priority.
- **Search** is debounced by 400 ms and keeps the previous results on screen while new ones load.
- **Lighthouse, product list page** (Lighthouse 13.9, production build served with
  `npm run preview`, seeded data, API on the same machine):

  | Preset                            | Performance score            | FCP   | LCP   | CLS |
  | --------------------------------- | ---------------------------- | ----- | ----- | --- |
  | Mobile (slow 4G, 4× CPU slowdown) | **88** median of 5 (73 – 92) | 0.8 s | 3.2 s | 0   |
  | Desktop                           | **97** median of 5 (87 – 99) | 0.2 s | 1.0 s | 0   |

  The scores moved between runs with the load on the machine (mobile blocking time 140 – 850 ms).
  What holds LCP back on mobile is that the product photos are known only after the API answers
  and are larger than the grid needs: see [With more time](#with-more-time).

- **Memoization:** none was added for speed, because profiling found nothing to fix. The whole
  app was temporarily wrapped in React's `<Profiler>` on the product list page, the busiest view, in the
  development build (which is slower than production):

  | Interaction                         | Commits | Slowest commit |
  | ----------------------------------- | ------- | -------------- |
  | Typing six characters in the search | 6       | 0.7 ms         |
  | Results arriving after the debounce | 2       | 12 ms          |
  | Ticking "In stock only"             | 2       | 6 ms           |
  | Changing the sort order             | 2       | 5 ms           |
  | Clearing all filters                | 1       | 12 ms          |

  Every commit fits in one 16 ms frame. Typing is cheap because the search box keeps its text in
  its own state, so a keystroke re-renders the input and not the grid. `useCallback` appears in a
  few hooks only where a function must keep its identity for an effect to work correctly.

## Known limitations

- **Not verified end to end with live keys.** Real Stripe payments and Cloudinary uploads were not
  run on the development machine (no keys there). The payment flow is covered by API tests with a
  mocked Stripe client and was exercised in the browser with a locally signed webhook; image
  upload was only exercised up to the validation layer. The Docker setup and `render.yaml` are
  untested too.
- **Search matches whole words.** It uses a MongoDB text index, so "lap" does not find "laptop".
  Results follow the chosen sort order (newest, price or rating), not relevance.
- **One session per user.** A single refresh token is stored, so logging in on a second device
  signs out the first.
- **A soft-deleted product keeps its SKU and slug**; they cannot be reused for a new product.
- **Replaced product images stay in Cloudinary.** Nothing cleans up files that are no longer used.
- **Days are UTC days** in "orders today" and the revenue chart.
- **Refund failures are only logged.** If Stripe rejects the automatic refund of a cancelled paid
  order, someone has to refund it from the Stripe dashboard.
- **The rate limiter keeps its counters in memory**, so they are per server instance and reset on
  restart.
- **The card form is Stripe's own component**, so it is the one form not built with React Hook
  Form. Card data never reaches this code.
- **Admin tables scroll sideways** on narrow phones rather than turning into cards.
- **`npm audit` in `server/`** reports moderate advisories in Jest's own dependencies. They are
  development-only; `npm audit --omit=dev` is clean, as is the client.
- No email verification or password reset by email (not part of the brief).

## With more time

- End-to-end browser tests (Playwright) for checkout with Stripe's test cards.
- Smaller, responsive product images (Cloudinary transformations with `srcset`) and a blur
  placeholder: the biggest remaining win for mobile LCP.
- Partial-word and typo-tolerant search (Atlas Search).
- Several sessions per user, with a "log out everywhere" button.
- Emails: order confirmation, shipping updates, password reset.
- Admin: refunds and cancellation from the order table, an order status history, category management.
- TypeScript on both sides, sharing the Zod schemas between API and client.
- A shared store (Redis) for rate limits, so the API can run on several instances.
