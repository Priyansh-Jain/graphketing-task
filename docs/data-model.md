# Data model

The API stores its data in MongoDB through Mongoose. There are seven collections, one per model in
[`server/src/models`](../server/src/models). Mongoose names each collection after its model, in lower case and plural
(`users`, `categories`, `products`, `carts`, `orders`, `reviews`, `webhookevents`).

Three rules hold everywhere:

- **Money is an integer number of cents.** `1999` means $19.99. This applies to `price`, `subtotal`, `shipping` and `total`.
- **Timestamps.** Every model except `WebhookEvent` has `createdAt` and `updatedAt`, maintained by Mongoose.
- **The database must be a replica set.** Placing and cancelling orders, marking an order as paid and writing reviews
  use multi-document transactions.

## Diagram

`CartItem`, `OrderItem`, `Address` and `ShippingAddress` are **embedded sub-documents**, not collections: they live inside
their parent document and have no `_id` of their own. They are drawn as boxes only to show their fields.

```mermaid
erDiagram
    User ||--o| Cart : "has one"
    User ||--o{ Order : "places"
    User ||--o{ Review : "writes"
    User ||--o| Address : "embeds"
    Category ||--o{ Product : "contains"
    Product ||--o{ Review : "receives"
    Cart ||--o{ CartItem : "embeds"
    CartItem }o--|| Product : "refers to"
    Order ||--|{ OrderItem : "embeds"
    OrderItem }o--|| Product : "is a snapshot of"
    Order ||--|| ShippingAddress : "embeds"

    User {
        ObjectId _id PK
        string name
        string email UK "lower case"
        string role "customer or admin"
        boolean isActive "false means deactivated"
        string passwordHash "bcrypt, never returned"
        string refreshTokenHash "SHA-256, never returned"
        Date createdAt
        Date updatedAt
    }

    Address {
        string line1
        string line2 "optional"
        string city
        string state
        string postalCode
        string country
    }

    Category {
        ObjectId _id PK
        string name
        string slug UK
        Date createdAt
        Date updatedAt
    }

    Product {
        ObjectId _id PK
        string name
        string slug UK
        string description
        number price "integer cents"
        ObjectId category FK "Category"
        string_array images "at most 4 URLs"
        number stock "whole number, never below 0"
        string sku UK "upper case"
        number avgRating "copied from reviews"
        number reviewCount "copied from reviews"
        boolean isDeleted "soft delete"
        Date createdAt
        Date updatedAt
    }

    Cart {
        ObjectId _id PK
        ObjectId user FK, UK "User, one cart per user"
        Date createdAt
        Date updatedAt
    }

    CartItem {
        ObjectId product FK "Product"
        number quantity "at least 1"
    }

    Order {
        ObjectId _id PK
        ObjectId user FK "User"
        number subtotal "integer cents"
        number shipping "integer cents"
        number total "integer cents"
        string status "pending, paid, shipped, delivered or cancelled"
        string paymentIntentId "Stripe PaymentIntent id"
        Date paidAt
        Date cancelledAt
        Date createdAt
        Date updatedAt
    }

    OrderItem {
        ObjectId product FK "Product"
        string name "copied when the order was placed"
        number price "cents per unit, copied"
        number quantity "at least 1"
        string image "copied"
    }

    ShippingAddress {
        string fullName
        string line1
        string line2 "optional"
        string city
        string state
        string postalCode
        string country
    }

    Review {
        ObjectId _id PK
        ObjectId user FK "User"
        ObjectId product FK "Product"
        number rating "whole number from 1 to 5"
        string comment
        Date createdAt
        Date updatedAt
    }

    WebhookEvent {
        ObjectId _id PK
        string eventId UK "Stripe event id"
        Date receivedAt "removed after 30 days"
    }
```

`WebhookEvent` has no reference to another collection: it only records which Stripe events have been processed.

## User

Model: [`User.js`](../server/src/models/User.js)

| Field                    | Type               | Notes                                                                                                                            |
| ------------------------ | ------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| `name`                   | String             | Required, trimmed.                                                                                                               |
| `email`                  | String             | Required, **unique**, stored trimmed and in lower case.                                                                          |
| `role`                   | String             | `customer` or `admin`. Default `customer`.                                                                                       |
| `address`                | embedded `Address` | Optional. See the fields below.                                                                                                  |
| `isActive`               | Boolean            | Default `true`. Set to `false` when an admin deactivates the account.                                                            |
| `passwordHash`           | String             | Required. bcrypt hash (cost 12). **Hidden**: `select: false`.                                                                    |
| `refreshTokenHash`       | String             | SHA-256 hash of the one refresh token that is currently valid. **Hidden**: `select: false`. Absent when the user has no session. |
| `createdAt`, `updatedAt` | Date               | Set by Mongoose.                                                                                                                 |

Embedded `Address` (no `_id`): `line1`, `city`, `state`, `postalCode`, `country` are required trimmed strings; `line2` is optional. `country` is a two-letter ISO 3166-1 code such as `US`, the format Stripe needs.

| Index            | Purpose                                         |
| ---------------- | ----------------------------------------------- |
| `email` (unique) | One account per email, and the lookup at login. |

Design decisions:

- **The hashes cannot leak by accident.** Both are excluded from every query unless explicitly selected, and the
  `toJSON` transform deletes them (and `__v`) again before a user is serialised.
- **Refresh tokens are stored hashed, one per user.** The raw token only exists in the client's `HttpOnly` cookie.
  SHA-256 is used instead of bcrypt because the token is already random and longer than the 72 bytes bcrypt reads.
  Refreshing swaps the hash in one atomic update that only matches while the presented token is still the current one,
  so each token works once. A correctly signed token that no longer matches clears the hash, which ends the session.
- **Accounts are deactivated, not deleted.** `isActive` is checked on every authenticated request, because the user is
  loaded from the database each time. Deactivating also clears `refreshTokenHash`.

## Category

Model: [`Category.js`](../server/src/models/Category.js)

| Field                    | Type   | Notes                                      |
| ------------------------ | ------ | ------------------------------------------ |
| `name`                   | String | Required, trimmed.                         |
| `slug`                   | String | Required, **unique**, lower case, trimmed. |
| `createdAt`, `updatedAt` | Date   | Set by Mongoose.                           |

| Index           | Purpose                                                                       |
| --------------- | ----------------------------------------------------------------------------- |
| `slug` (unique) | The catalogue filter `?category=<slug>` resolves the slug to the category id. |

Design decisions:

- Categories are a flat list. The API only reads them; they are created by the seed script.

## Product

Model: [`Product.js`](../server/src/models/Product.js)

| Field                    | Type                  | Notes                                                                                |
| ------------------------ | --------------------- | ------------------------------------------------------------------------------------ |
| `name`                   | String                | Required, trimmed.                                                                   |
| `slug`                   | String                | Required, **unique**, lower case, trimmed. Public product pages are addressed by it. |
| `description`            | String                | Required, trimmed.                                                                   |
| `price`                  | Number                | Required. Integer cents: at least 0 and validated to be a whole number.              |
| `category`               | ObjectId → `Category` | Required.                                                                            |
| `images`                 | [String]              | Image URLs, at most 4.                                                               |
| `stock`                  | Number                | Required. Whole number, at least 0.                                                  |
| `sku`                    | String                | Required, **unique**, stored trimmed and in upper case.                              |
| `avgRating`              | Number                | Default 0, from 0 to 5. Copied from the reviews.                                     |
| `reviewCount`            | Number                | Default 0. Copied from the reviews.                                                  |
| `isDeleted`              | Boolean               | Default `false`. Soft-delete flag.                                                   |
| `createdAt`, `updatedAt` | Date                  | Set by Mongoose.                                                                     |

| Index                                                        | Purpose                                                 |
| ------------------------------------------------------------ | ------------------------------------------------------- |
| `slug` (unique)                                              | Reading a product by its slug.                          |
| `sku` (unique)                                               | No two products share a SKU.                            |
| text index on `name` (weight 5) and `description` (weight 1) | Full-text search of the catalogue.                      |
| `{ category: 1, price: 1 }`                                  | Category pages filtered or sorted by price.             |
| `{ price: 1 }`                                               | Price filter and price sort across the whole catalogue. |

Design decisions:

- **Stock cannot be oversold.** An order reserves stock with one atomic update,
  `findOneAndUpdate({ _id, isDeleted: false, stock: { $gte: quantity } }, { $inc: { stock: -quantity } })`.
  The check and the decrement are a single operation, so when two customers want the last unit only one update matches;
  the other request gets `409`. A cancelled order gives its quantities back with `$inc`.
- **`avgRating` and `reviewCount` are denormalised** from the reviews collection, so product lists can filter and sort
  by rating without aggregating reviews. They are recalculated inside the same transaction as every review write.
- **Soft delete.** Deleting sets `isDeleted: true`. Catalogue, cart and stock-reservation queries all filter on it, while
  past orders and reviews keep pointing at the document. The unique indexes still cover deleted products, so their
  `slug` and `sku` stay taken.

## Cart

Model: [`Cart.js`](../server/src/models/Cart.js)

| Field                    | Type                  | Notes                 |
| ------------------------ | --------------------- | --------------------- |
| `user`                   | ObjectId → `User`     | Required, **unique**. |
| `items`                  | [embedded `CartItem`] | May be empty.         |
| `createdAt`, `updatedAt` | Date                  | Set by Mongoose.      |

Embedded `CartItem` (no `_id`):

| Field      | Type                 | Notes                 |
| ---------- | -------------------- | --------------------- |
| `product`  | ObjectId → `Product` | Required.             |
| `quantity` | Number               | Required, at least 1. |

| Index           | Purpose                                          |
| --------------- | ------------------------------------------------ |
| `user` (unique) | Exactly one cart per user, found by the user id. |

Design decisions:

- **The cart stores no prices.** Every read prices the lines from the current product documents, so a client cannot
  influence what it pays and a price change shows up at once.
- The cart is created on the first write (an upsert) and emptied, not removed, when an order is placed.
- A guest's cart is never stored. It stays in the browser until login, when it is merged into this document.

## Order

Model: [`Order.js`](../server/src/models/Order.js)

| Field                    | Type                       | Notes                                                                                      |
| ------------------------ | -------------------------- | ------------------------------------------------------------------------------------------ |
| `user`                   | ObjectId → `User`          | Required.                                                                                  |
| `items`                  | [embedded `OrderItem`]     | Required.                                                                                  |
| `shippingAddress`        | embedded `ShippingAddress` | Required. `fullName` plus the same fields as `Address`.                                    |
| `subtotal`               | Number                     | Required. Integer cents.                                                                   |
| `shipping`               | Number                     | Required. Integer cents.                                                                   |
| `total`                  | Number                     | Required. Integer cents, `subtotal + shipping`. This is the amount charged through Stripe. |
| `status`                 | String                     | `pending`, `paid`, `shipped`, `delivered` or `cancelled`. Default `pending`.               |
| `paymentIntentId`        | String                     | Id of the Stripe PaymentIntent, set when a payment is started.                             |
| `paidAt`                 | Date                       | Set when the Stripe webhook marks the order as paid.                                       |
| `cancelledAt`            | Date                       | Set when the order is cancelled.                                                           |
| `createdAt`, `updatedAt` | Date                       | Set by Mongoose.                                                                           |

Embedded `OrderItem` (no `_id`):

| Field      | Type                 | Notes                                                      |
| ---------- | -------------------- | ---------------------------------------------------------- |
| `product`  | ObjectId → `Product` | Required.                                                  |
| `name`     | String               | Required. Copied from the product.                         |
| `price`    | Number               | Required. Integer cents per unit, copied from the product. |
| `quantity` | Number               | Required, at least 1.                                      |
| `image`    | String               | The product's first image, copied.                         |

| Index                         | Purpose                                                                                               |
| ----------------------------- | ----------------------------------------------------------------------------------------------------- |
| `{ user: 1, status: 1 }`      | A customer's orders, and the review check "does this customer have a delivered order with product X". |
| `{ status: 1, createdAt: 1 }` | The admin filters by status and date, and the job that expires old pending orders.                    |

Design decisions:

- **Order lines are snapshots.** Name, unit price and image are copied when the order is placed, so editing or deleting
  a product later never changes a past order. The `product` reference is kept for links to the product page, for the
  review check and for the best-seller statistics.
- **Totals are calculated on the server** when the order is placed, by the same pricing function the cart uses
  (shipping is 499, or 0 from a subtotal of 5000). The shipping address is a copy, not a reference to the user's address.
- **Placing an order is one transaction:** reserve stock for every line, create the order, empty the cart.
  If one line cannot be reserved, nothing is written.
- **Status changes are atomic.** Each transition is a `findOneAndUpdate` whose filter contains the status the order must
  currently have (`pending` → `paid`, `paid` → `shipped`, `shipped` → `delivered`, `pending` or `paid` → `cancelled`).
  Cancelling restores the stock in the same transaction, so an order can never be cancelled and restocked twice.
- A scheduled job cancels orders that have been `pending` for more than 30 minutes and releases their stock.

## Review

Model: [`Review.js`](../server/src/models/Review.js)

| Field                    | Type                 | Notes                               |
| ------------------------ | -------------------- | ----------------------------------- |
| `user`                   | ObjectId → `User`    | Required. The author.               |
| `product`                | ObjectId → `Product` | Required.                           |
| `rating`                 | Number               | Required. Whole number from 1 to 5. |
| `comment`                | String               | Required, trimmed.                  |
| `createdAt`, `updatedAt` | Date                 | Set by Mongoose.                    |

| Index                              | Purpose                                                                                  |
| ---------------------------------- | ---------------------------------------------------------------------------------------- |
| `{ user: 1, product: 1 }` (unique) | One review per customer per product, enforced by the database even if two requests race. |
| `{ product: 1, createdAt: -1 }`    | A product's reviews, newest first.                                                       |

Design decisions:

- **Who may review is not stored.** It is checked when the review is written: the author needs an order with status
  `delivered` that contains the product.
- **The product's rating follows its reviews.** Creating, editing or deleting a review recalculates `avgRating`
  (rounded to one decimal) and `reviewCount` on the product in the same transaction, so the two cannot drift apart.

## WebhookEvent

Model: [`WebhookEvent.js`](../server/src/models/WebhookEvent.js)

| Field        | Type   | Notes                                           |
| ------------ | ------ | ----------------------------------------------- |
| `eventId`    | String | Required, **unique**. The id of a Stripe event. |
| `receivedAt` | Date   | Default: the time of insertion.                 |

| Index                       | Purpose                                                                            |
| --------------------------- | ---------------------------------------------------------------------------------- |
| `eventId` (unique)          | Makes the webhook idempotent: the same event cannot be recorded twice.             |
| `receivedAt` (TTL, 30 days) | MongoDB removes old records by itself. Stripe retries an event for 3 days at most. |

Design decisions:

- **Stripe events are deduplicated by the database.** The event id is inserted in the same transaction that moves the
  order from `pending` to `paid`. When Stripe delivers an event a second time, the insert hits the unique index, the
  transaction rolls back and nothing changes; the webhook still answers `200` so Stripe stops retrying.
