# Deployment guide

How to put the store online on one public URL. It takes four free accounts:
[MongoDB Atlas](https://www.mongodb.com/atlas) (database), [Stripe](https://stripe.com) (test-mode
payments), [Cloudinary](https://cloudinary.com) (image uploads) and a Node host. The steps below
use [Render](https://render.com); any host that runs Node 20+ works the same way.

> **Status:** the single-service mode described here was run and checked locally (production
> build, `NODE_ENV=production`, `CLIENT_DIST_DIR` set). The Render Blueprint (`render.yaml`) was
> written from Render's documentation and has **not** been run. If it gives trouble, use the
> manual settings in step 4: they do the same thing. The Content-Security-Policy entries for
> Stripe follow Stripe's published list but could not be exercised without real keys: if the card
> form does not appear on the live site, look in the browser console for a blocked address and
> add its host in `server/src/config/security.js`.

## What gets deployed

```mermaid
flowchart LR
  Browser -->|"pages and /api"| App["Render web service<br/>Express: API + built React app"]
  App --> Atlas[("MongoDB Atlas<br/>replica set")]
  App --> Cloudinary["Cloudinary<br/>product images"]
  Browser -->|"card details"| Stripe
  App -->|"create payment"| Stripe
  Stripe -->|"webhook: payment succeeded"| App
```

One service serves both the React app and the API. Because the browser only ever talks to one
origin, there is no CORS setup to get wrong and the refresh cookie is a first-party cookie.

## 1. Database: MongoDB Atlas

1. Create a free **M0** cluster. Atlas clusters are replica sets, which the order transactions need.
2. _Database Access_: add a database user with a password.
3. _Network Access_: allow `0.0.0.0/0` (Render's free plan has no fixed IP address).
4. _Connect → Drivers_: copy the connection string and put the database name before the `?`:
   `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/mini-store?retryWrites=true&w=majority`

## 2. Payments: Stripe (test mode)

1. In the Stripe dashboard switch to **test mode** and open _Developers → API keys_.
2. Note the **publishable key** (`pk_test_…`) and the **secret key** (`sk_test_…`).
3. The webhook is added in step 6, once the site has a URL.

## 3. Images: Cloudinary

From the Cloudinary dashboard note the **cloud name**, **API key** and **API secret**.

## 4. The web service: Render

**With the Blueprint:** _New → Blueprint_, pick the repository. Render reads `render.yaml` and
asks for the values marked `sync: false` (table below).

**Or by hand:** _New → Web Service_, pick the repository, then:

| Setting           | Value                                                                                                        |
| ----------------- | ------------------------------------------------------------------------------------------------------------ |
| Runtime           | Node                                                                                                         |
| Root directory    | _(empty: the repository root)_                                                                               |
| Build command     | `npm ci --include=dev --prefix client && npm run build --prefix client && npm ci --omit=dev --prefix server` |
| Start command     | `npm start --prefix server`                                                                                  |
| Health check path | `/api/health`                                                                                                |

Environment variables:

| Variable                      | Value                                                                                |
| ----------------------------- | ------------------------------------------------------------------------------------ |
| `NODE_VERSION`                | `22`                                                                                 |
| `NODE_ENV`                    | `production`                                                                         |
| `CLIENT_DIST_DIR`             | `../client/dist`                                                                     |
| `CLIENT_ORIGINS`              | The site's own URL, exactly, without a trailing slash: `https://<name>.onrender.com` |
| `MONGODB_URI`                 | The Atlas connection string from step 1                                              |
| `JWT_ACCESS_SECRET`           | A long random string (the Blueprint generates it)                                    |
| `JWT_REFRESH_SECRET`          | A different long random string (the Blueprint generates it)                          |
| `STRIPE_SECRET_KEY`           | `sk_test_…`                                                                          |
| `STRIPE_WEBHOOK_SECRET`       | `whsec_…` from step 6 (enter any placeholder until then)                             |
| `VITE_STRIPE_PUBLISHABLE_KEY` | `pk_test_…` (read while the client is built: redeploy after changing it)             |
| `CLOUDINARY_CLOUD_NAME`       | From step 3                                                                          |
| `CLOUDINARY_API_KEY`          | From step 3                                                                          |
| `CLOUDINARY_API_SECRET`       | From step 3                                                                          |

Generate a secret with:
`node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

`PORT` is set by Render. The API refuses to start if a required variable is missing and logs
which one, so a mistake here shows up in the deploy log straight away.

## 5. Fill the database

Run the seed once from your own machine, pointed at Atlas. It reads the seed passwords from
`server/.env` (`SEED_ADMIN_PASSWORD`, `SEED_CUSTOMER_PASSWORD`).

```bash
cd server
MONGODB_URI="<the Atlas connection string>" npm run seed
```

> The seed **deletes everything** in that database first.

## 6. The Stripe webhook

Orders are marked paid by Stripe's webhook, never by the browser.

1. Stripe dashboard (test mode) → _Developers → Webhooks → Add endpoint_.
2. Endpoint URL: `https://<name>.onrender.com/api/payments/webhook`
3. Event to send: `payment_intent.succeeded`
4. Copy the endpoint's **signing secret** (`whsec_…`) into `STRIPE_WEBHOOK_SECRET` on Render and
   let the service redeploy.

## 7. Check the live site

- `https://<name>.onrender.com/api/health` answers `{"success":true,…}`
- The home page shows products; `/api/docs` shows the API reference.
- Log in as the seeded customer, add a product to the cart, check out with the card
  `4242 4242 4242 4242` (any future date, any CVC). The result page should turn to **Paid**
  within a few seconds: that is the webhook arriving.
- Log in as the admin, open **Admin → Products → New product** and upload an image: that checks
  Cloudinary.

## Good to know

- **Free plan sleep.** Render's free services stop after about 15 minutes without traffic, and the
  next visit waits for a restart (up to a minute). The job that cancels unpaid orders after 30
  minutes only runs while the service is awake; it catches up on the first minute after waking.
- **`CLIENT_ORIGINS` must match the address bar.** If logging in fails with "Origin … is not
  allowed by CORS", the value differs from the site's URL (check `https`, `www` and a trailing
  slash).
- **Two services instead of one.** To host the React app elsewhere (Netlify, Vercel, nginx), leave
  `CLIENT_DIST_DIR` unset and make that host forward `/api/*` to the API, as `client/nginx.conf`
  does. Keep the app and the API on one origin; the refresh cookie is `SameSite=Strict`.
- **Docker.** `docker compose up` (see the README) runs the same three parts on any machine with
  Docker; put a TLS-terminating proxy in front of port 8080 for a public deployment.
