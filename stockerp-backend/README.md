# STOCKERP backend

Company-isolated REST API for the STOCKERP React application. Built with
Node.js ES modules, Express, MongoDB/Mongoose, JWT, Zod, Nodemailer, Jest, and
Supertest.

## Requirements and local setup

- Node.js 20 or newer.
- MongoDB Atlas or a local MongoDB **replica set**. Receipt validation,
  reservations, delivery, transfers, inventory counts, invoice posting, and
  payment posting use transactions and intentionally fail if transactions are
  unavailable.
- A development SMTP sink such as Mailpit (`127.0.0.1:1025`, web inbox on
  `8025`) for verification/reset messages.

```powershell
Copy-Item .env.example .env
npm install
npm run dev
```

Set `MONGODB_URI` to the replica-set URI and set a random `JWT_SECRET` of at
least 32 characters. Configure `CLIENT_URL` to the frontend origin. For local
email testing, use Mailpit or another test SMTP server; no external email
provider or billing gateway is selected by default.

Useful URLs:

- `GET /health`
- `GET /openapi.json`
- `GET /docs`
- API root: `/api/v1`

Run automated tests with `npm test`. The API tests use an in-memory MongoDB
replica set and exercise tenant isolation, authentication, TND arithmetic, and
the receipt → stock → reservation → delivery → invoice → payment workflow.

## Security and tenancy

- All ERP endpoints require a bearer access token. The short-lived access JWT
  is returned from login/refresh; a rotating refresh token is stored as a hash
  and sent only in an HttpOnly, SameSite=Lax cookie.
- Every resource query derives `companyId` from the authenticated user. Client
  `companyId`, actor, status, and reference fields are rejected when supplied.
- Warehouse-scoped users are restricted to their assigned locations on
  warehouse inventory routes and stock workflows.
- Authentication endpoints are rate-limited. Passwords and one-time tokens
  are hashed at rest; error responses do not disclose reset-account existence.
- SMTP is configurable through environment variables. Email delivery failures
  surface as API errors rather than silently succeeding.

## Business decisions implemented

- TND accounting values are stored as integer millimes; API amounts are numeric
  TND with three fractional digits. Discounts and tax are rounded at line
  boundaries.
- Stock valuation uses weighted-average cost per product and warehouse.
- Supplier receipts do not modify stock until validated. Partial receipts are
  supported. Over-receipt is disabled by default; an excess requires an
  explicit approval action by an Admin or Manager and is retained in the
  receipt audit trail.
- Confirmed customer orders reserve available stock. Delivery validation
  deducts physical stock and releases the matching reservation. Cancellations
  release remaining reservations.
- Payments are entered manually by authorized finance roles and support cash,
  bank transfer, and cheque. Posted payments are reversed through an audited
  void operation.
- Receivables aging bands are 0–30, 31–60, 61–90, and over 90 days.
- No subscription history, billing gateway, or card data is persisted.

## API modules

| Module | Key paths |
|---|---|
| Auth | `/auth/register`, `/login`, `/verify-email`, `/refresh`, `/logout`, `/me`, `/forgot-password`, `/reset-password`, `/change-password` |
| Inventory | `/inventory/products`, `/categories`, `/warehouses`, `/stock`, `/movements`, `/adjustments`, `/transfers`, `/counts` |
| Purchasing | `/purchasing/suppliers`, `/orders`, `/receipts`, `/payments` |
| Sales | `/sales/customers`, `/quotations`, `/orders`, `/deliveries` |
| Finance | `/finance/invoices`, `/customer-payments`, `/supplier-payments`, `/overview` |
| Insights | `/dashboard`, `/reports/sales`, `/purchases`, `/inventory`, `/aging`, `/financial`, `/payments` |
| Administration | `/administration/company`, `/users`, `/roles`, `/notifications` |

List responses use `{ items, pagination }`; single-resource responses use
`{ item }`. Errors use `{ error: { code, message, details? } }`. List filters
include `page`, `pageSize`, `search`, `status`, `from`, and `to`; page size is
capped at 100.

## Frontend integration note

The current React pages still use local mock records and mock authentication.
The existing service clients are not yet wired to these endpoints, and several
prototype forms submit display names or single-product fields. The backend
resolves names only within the authenticated company and stores transaction
lines as arrays. A separate frontend integration change must replace mock
state, map form labels to API identifiers, send bearer tokens/credentials, and
render server validation/workflow states. The React application was not
modified as part of this backend work.
