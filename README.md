# Oven Express — Website & Online Ordering

Dynamic website for Oven Express with online ordering. Payment is collected offline (cash/UPI on delivery, or at the counter for pickup) — there is no payment gateway.

## Running it

```
npm install
npm start
```

- Customer site: http://localhost:3000
- Restaurant order dashboard: http://localhost:3000/admin.html

Keep the dashboard open on a phone, tablet or PC at the restaurant/counter — it shows every new order instantly (toast + sound + browser notification) over a live connection, no refreshing needed. Customers get the same kind of live update back: the moment staff change an order's status (Accepted/Preparing/Ready/etc.), the customer's own browser tab pops a notification and updates a floating "track your order" pill, with no polling or refresh needed on their end either.

## What's editable

- `data/menu.js` — categories and menu items (name, description, price, veg/non-veg, emoji, `popular` flag, `branches` availability). Prices and item names are transcribed from a real in-store Oven Xpress menu board (see comment at the top of the file for the anchor items and sourcing notes) — it's a curated subset of the full 250+ item in-store menu, not the complete thing.
- `data/branches.js` — branch name, address, phone, hours, `note` (shown on the branch picker)
- Colors/fonts: `public/css/style.css` (customer site) and `public/css/admin.css` (dashboard)
- Logo: currently a 🔥 emoji in the header — replace with an `<img>` tag once you have a real logo file

## How orders work

1. Customer browses the branch-scoped menu (each branch only shows items it actually carries), picks a branch, adds items to cart, and checks out with name, phone, delivery address (or pickup), and notes.
2. The order is validated and priced server-side (prices always come from `data/menu.js`, never trusted from the browser, and items are checked against that branch's menu) and saved to `data/orders.json`.
3. The dashboard receives it instantly and the restaurant can Accept → Start Preparing → Mark Ready → Complete (or Cancel).
4. Every status change is pushed straight back to that customer's own browser tab (a per-order live connection, not shared with other customers) — they see it update live and get a toast/sound/notification without needing to keep refreshing.

## Notes

- Orders persist in `data/orders.json` (plain JSON file, no database setup required). Back this file up periodically if you rely on order history.
- No online payment is integrated by design — checkout only confirms cash/UPI on delivery or pay-at-counter for pickup.
- To deploy this publicly (not just on your local machine), it needs to run on a server/host (e.g. a small VPS, Render, Railway) with `npm start` kept running — ask if you'd like help with that.
