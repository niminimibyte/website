# Orders and numbered boxes (Supabase)

The website stays a static site on Cloudflare. Everything that needs a server
lives in Supabase:

- **Database** (`migrations/`): 125 numbered boxes per game (115 at first; `20261202120000_edition_125.sql` adds 116 to 125), orders, and the
  rules for holding, selling and releasing numbers. All changes go through
  database functions that lock the box first, so two buyers can never get the
  same number.
- **Edge Functions** (`functions/`):
  - `checkout`: holds the chosen numbers for 10 minutes and creates the
    Razorpay order. Prices come from the database, never from the browser.
    Also saves the buyer's "How did you find our games?" answer on the order
    (`heard_from`, from `20261228000000_heard_from.sql`; options in `lib/heard-from.ts`).
  - `confirm-payment`: checks Razorpay's signature after a payment, then
    marks the boxes sold.
  - `payment-webhook`: Razorpay's server-to-server notice that does the
    same thing, in case the buyer closes the tab before the confirm call runs.
  - `report-issue`: the checkout page reports failures on our side here (server
    unreachable, server error, Razorpay not loading). Emails the owner, at most
    once an hour per kind of problem (`claim_alert` in `20261210000000_alerts.sql`).
    The payment functions raise the same alerts for their own errors.
  - `daily-digest`: run at 9:00 AM IST by pg_cron; emails a summary of checkouts
    abandoned in the last day, and nothing on days with none.
- **Deploying from the dashboard editor**: the editor takes one file per function,
  so each deploy is `_shared/*.ts` it uses plus the function's `index.ts`, joined
  with the relative imports removed. All five functions run with Verify JWT off.
- **Admin page**: `/admin` on the website. Sign in with an email listed in
  the `admins` table. It shows live number grids and orders.

## One-time setup

1. Create a Supabase project (region: Mumbai).
2. SQL editor: run `migrations/20261130000000_stock_and_orders.sql`, then
   `insert into public.admins (email) values ('<admin email>');`
3. Authentication > Users: invite the admin email (so the magic link works;
   sign-ups by strangers are refused by the admin page).
4. Authentication > URL configuration: add `https://noisymoves.com/admin/`
   (and `http://localhost:3000/admin/` for testing) to the redirect URLs.
5. Deploy the functions: `supabase functions deploy checkout confirm-payment payment-webhook`
6. Function secrets (Supabase dashboard > Edge Functions > Secrets, entered by the owner):
   `PAYMENT_GATEWAY=razorpay`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`,
   `RAZORPAY_WEBHOOK_SECRET`, `ALLOWED_ORIGINS=https://noisymoves.com`,
   `ORDER_ALERT_URL` (order alert emails: the Google Apps Script web app in
   `order-alert/Code.gs`, which emails the owner's own Gmail when an order is paid,
   and also sends the problem alerts below), `CRON_SECRET` (any long random string;
   the same value goes in the `daily-digest` cron job)
7. Razorpay dashboard > Webhooks: URL
   `https://<project>.supabase.co/functions/v1/payment-webhook`, events
   `order.paid` and `payment.captured`, same webhook secret as above.
8. Cloudflare build settings (these two are public by design):
   `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

Use Razorpay **test** keys first and place a few fake orders before switching
to live keys.

## For the shop pages

```ts
import { useTakenNumbers } from "@/lib/stock";      // live taken numbers + "left" count
import { checkout } from "@/lib/checkout";          // hold -> Razorpay -> confirm
```

Each cart line is one copy, so several copies of a game are several lines. A
number of `"any"` lets the server pick a random free box (no clashes), and
`checkout()` returns the numbers actually given in `assigned`.

`checkout()` returns `{ ok: false, taken: ["blurt", "12"] }` if a number went
while the buyer was filling in the form, so the page can ask them to pick again.
