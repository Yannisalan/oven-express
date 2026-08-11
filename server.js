const express = require("express");
const fs = require("fs");
const path = require("path");

const branches = require("./data/branches");
const { categories, items } = require("./data/menu");

const app = express();
const PORT = process.env.PORT || 3000;

const DATA_DIR = path.join(__dirname, "data");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");
const COUNTER_FILE = path.join(DATA_DIR, "counter.json");

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ---------- persistence helpers ----------

function loadOrders() {
  if (!fs.existsSync(ORDERS_FILE)) return [];
  try {
    return JSON.parse(fs.readFileSync(ORDERS_FILE, "utf8"));
  } catch {
    return [];
  }
}

function saveOrders(orders) {
  fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2));
}

function nextOrderNumber() {
  let counter = { seq: 1000 };
  if (fs.existsSync(COUNTER_FILE)) {
    try {
      counter = JSON.parse(fs.readFileSync(COUNTER_FILE, "utf8"));
    } catch {
      /* fall back to default */
    }
  }
  counter.seq += 1;
  fs.writeFileSync(COUNTER_FILE, JSON.stringify(counter, null, 2));
  return `OE-${counter.seq}`;
}

let orders = loadOrders();

// ---------- SSE (live order notifications for admin dashboard) ----------

const sseClients = [];

function broadcast(event, data) {
  const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  sseClients.forEach((res) => res.write(payload));
}

app.get("/api/orders/stream", (req, res) => {
  res.set({
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    Connection: "keep-alive"
  });
  res.flushHeaders();
  res.write("retry: 2000\n\n");
  sseClients.push(res);

  req.on("close", () => {
    const idx = sseClients.indexOf(res);
    if (idx !== -1) sseClients.splice(idx, 1);
  });
});

// ---------- SSE (live status updates for the customer who placed a specific order) ----------

const orderSseClients = new Map(); // orderId -> Set<res>

function notifyOrderSubscribers(order) {
  const subs = orderSseClients.get(order.id);
  if (!subs || subs.size === 0) return;
  const payload = `event: order:update\ndata: ${JSON.stringify(order)}\n\n`;
  subs.forEach((res) => res.write(payload));
}

app.get("/api/orders/:id/stream", (req, res) => {
  const { id } = req.params;
  const order = orders.find((o) => o.id === id);
  if (!order) {
    return res.status(404).json({ error: "Order not found." });
  }

  res.set({
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    Connection: "keep-alive"
  });
  res.flushHeaders();
  res.write("retry: 2000\n\n");
  res.write(`event: order:update\ndata: ${JSON.stringify(order)}\n\n`);

  if (!orderSseClients.has(id)) orderSseClients.set(id, new Set());
  orderSseClients.get(id).add(res);

  req.on("close", () => {
    const subs = orderSseClients.get(id);
    if (subs) {
      subs.delete(res);
      if (subs.size === 0) orderSseClients.delete(id);
    }
  });
});

// ---------- read-only content APIs ----------

app.get("/api/menu", (req, res) => {
  const { branchId } = req.query;
  const scopedItems = branchId ? items.filter((i) => i.branches.includes(branchId)) : items;
  res.json({ categories, items: scopedItems });
});

app.get("/api/branches", (req, res) => {
  res.json(branches);
});

// ---------- orders ----------

const VALID_STATUSES = ["New", "Accepted", "Preparing", "Ready", "Completed", "Cancelled"];

app.get("/api/orders", (req, res) => {
  const { status, branchId } = req.query;
  let result = orders;
  if (status) result = result.filter((o) => o.status === status);
  if (branchId) result = result.filter((o) => o.branchId === branchId);
  res.json([...result].reverse());
});

app.post("/api/orders", (req, res) => {
  const body = req.body || {};
  const { customer, orderType, branchId, address, notes, cart } = body;

  if (!customer || !customer.name || !customer.phone) {
    return res.status(400).json({ error: "Customer name and phone are required." });
  }
  if (!["Delivery", "Pickup"].includes(orderType)) {
    return res.status(400).json({ error: "orderType must be Delivery or Pickup." });
  }
  const branch = branches.find((b) => b.id === branchId);
  if (!branch) {
    return res.status(400).json({ error: "Invalid branch selected." });
  }
  if (orderType === "Delivery" && (!address || !address.trim())) {
    return res.status(400).json({ error: "Delivery address is required for delivery orders." });
  }
  if (!Array.isArray(cart) || cart.length === 0) {
    return res.status(400).json({ error: "Cart is empty." });
  }

  // Recompute line items & total from server-side menu data (never trust client-sent prices)
  const lineItems = [];
  for (const line of cart) {
    const item = items.find((i) => i.id === line.id);
    const qty = Number(line.qty) || 0;
    if (!item || qty <= 0) {
      return res.status(400).json({ error: `Invalid item in cart: ${line.id}` });
    }
    if (!item.branches.includes(branchId)) {
      return res.status(400).json({ error: `${item.name} is not available at ${branch.name}.` });
    }
    lineItems.push({
      id: item.id,
      name: item.name,
      price: item.price,
      qty,
      lineTotal: item.price * qty
    });
  }
  const total = lineItems.reduce((sum, l) => sum + l.lineTotal, 0);

  const order = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    orderNumber: nextOrderNumber(),
    status: "New",
    createdAt: new Date().toISOString(),
    customer: { name: customer.name.trim(), phone: customer.phone.trim() },
    orderType,
    branchId,
    branchName: branch.name,
    address: orderType === "Delivery" ? address.trim() : null,
    notes: (notes || "").trim(),
    paymentMethod: orderType === "Delivery" ? "Cash / UPI on delivery" : "Pay at counter on pickup",
    items: lineItems,
    total
  };

  orders.push(order);
  saveOrders(orders);
  broadcast("order:new", order);

  res.status(201).json(order);
});

app.patch("/api/orders/:id/status", (req, res) => {
  const { id } = req.params;
  const { status } = req.body || {};
  if (!VALID_STATUSES.includes(status)) {
    return res.status(400).json({ error: `status must be one of ${VALID_STATUSES.join(", ")}` });
  }
  const order = orders.find((o) => o.id === id);
  if (!order) return res.status(404).json({ error: "Order not found." });

  order.status = status;
  order.updatedAt = new Date().toISOString();
  saveOrders(orders);
  broadcast("order:update", order);
  notifyOrderSubscribers(order);

  res.json(order);
});

app.listen(PORT, () => {
  console.log(`Oven Express server running at http://localhost:${PORT}`);
  console.log(`Admin dashboard at        http://localhost:${PORT}/admin.html`);
});
