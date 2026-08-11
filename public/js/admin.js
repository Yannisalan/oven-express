(() => {
  const state = {
    orders: new Map(), // id -> order
    branches: [],
    branchFilter: "",
    statusFilter: "",
    soundOn: localStorage.getItem("oe_admin_sound") !== "off"
  };

  const $ = (sel) => document.querySelector(sel);

  const NEXT_ACTIONS = {
    New: [
      { label: "Accept", status: "Accepted" },
      { label: "Cancel", status: "Cancelled", danger: true }
    ],
    Accepted: [
      { label: "Start Preparing", status: "Preparing" },
      { label: "Cancel", status: "Cancelled", danger: true }
    ],
    Preparing: [{ label: "Mark Ready", status: "Ready" }],
    Ready: [{ label: "Complete", status: "Completed" }],
    Completed: [],
    Cancelled: []
  };

  function timeAgo(iso) {
    return new Date(iso).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  // ---------- sound ----------

  function beep() {
    if (!state.soundOn) return;
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      [0, 0.18].forEach((delay, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = i === 0 ? 880 : 1046;
        gain.gain.setValueAtTime(0.0001, ctx.currentTime + delay);
        gain.gain.exponentialRampToValueAtTime(0.3, ctx.currentTime + delay + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + delay + 0.3);
        osc.connect(gain).connect(ctx.destination);
        osc.start(ctx.currentTime + delay);
        osc.stop(ctx.currentTime + delay + 0.32);
      });
    } catch {
      /* audio not available */
    }
  }

  // ---------- toast + OS notification ----------

  function showToast(order) {
    const el = document.createElement("div");
    el.className = "toast";
    el.innerHTML = `🔔 <strong>New order ${order.orderNumber}</strong><br>${order.customer.name} · ${order.orderType} · ₹${order.total}<br><small>${order.branchName}</small>`;
    $("#toastHost").appendChild(el);
    setTimeout(() => el.remove(), 8000);

    if (window.Notification && Notification.permission === "granted") {
      new Notification(`New order ${order.orderNumber}`, {
        body: `${order.customer.name} · ${order.orderType} · ₹${order.total} · ${order.branchName}`
      });
    }
  }

  if (window.Notification && Notification.permission === "default") {
    Notification.requestPermission().catch(() => {});
  }

  // ---------- rendering ----------

  function statusBadgeStyle(status) {
    const colors = {
      New: "#fdece5",
      Accepted: "#e6f0fa",
      Preparing: "#fdf3d9",
      Ready: "#e5f5e8",
      Completed: "#eee",
      Cancelled: "#fbe6e5"
    };
    return `background:${colors[status] || "#eee"}`;
  }

  function orderCardHTML(order) {
    const actions = NEXT_ACTIONS[order.status] || [];
    return `
      <div class="order-card status-${order.status}" data-id="${order.id}">
        <div class="order-card-top">
          <div>
            <div class="order-number">${order.orderNumber}</div>
            <div class="order-time">${timeAgo(order.createdAt)}</div>
          </div>
          <span class="order-status-badge" style="${statusBadgeStyle(order.status)}">${order.status}</span>
        </div>
        <div class="order-meta">
          <strong>${order.customer.name}</strong> · ${order.customer.phone}<br>
          ${order.orderType === "Delivery" ? "🛵 Delivery" : "🏬 Pickup"} · ${order.branchName}
          ${order.address ? `<br>📍 ${order.address}` : ""}
        </div>
        <ul class="order-items">
          ${order.items.map((i) => `<li><span>${i.qty} × ${i.name}</span><span>₹${i.lineTotal}</span></li>`).join("")}
        </ul>
        <div class="order-total"><span>Total</span><span>₹${order.total}</span></div>
        ${order.notes ? `<div class="order-notes">📝 ${order.notes}</div>` : ""}
        <div class="order-payment">${order.paymentMethod}</div>
        <div class="order-actions">
          ${actions
            .map(
              (a) =>
                `<button class="status-btn ${a.danger ? "danger" : ""}" data-id="${order.id}" data-status="${a.status}">${a.label}</button>`
            )
            .join("")}
        </div>
      </div>`;
  }

  function renderOrders() {
    let list = Array.from(state.orders.values());
    if (state.branchFilter) list = list.filter((o) => o.branchId === state.branchFilter);
    if (state.statusFilter) list = list.filter((o) => o.status === state.statusFilter);
    list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    $("#ordersList").innerHTML =
      list.map(orderCardHTML).join("") || `<div class="empty-state">No orders yet. New orders will appear here instantly.</div>`;

    document.querySelectorAll(".status-btn").forEach((btn) => {
      btn.addEventListener("click", () => updateStatus(btn.dataset.id, btn.dataset.status));
    });
  }

  async function updateStatus(id, status) {
    await fetch(`/api/orders/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    });
  }

  // ---------- data loading ----------

  async function loadBranches() {
    const res = await fetch("/api/branches");
    state.branches = await res.json();
    const sel = $("#branchFilter");
    state.branches.forEach((b) => {
      const opt = document.createElement("option");
      opt.value = b.id;
      opt.textContent = b.name;
      sel.appendChild(opt);
    });
  }

  async function loadOrders() {
    const res = await fetch("/api/orders");
    const orders = await res.json();
    orders.forEach((o) => state.orders.set(o.id, o));
    renderOrders();
  }

  function connectStream() {
    const es = new EventSource("/api/orders/stream");
    const conn = $("#connStatus");

    es.onopen = () => {
      conn.textContent = "live";
      conn.classList.remove("offline");
    };
    es.onerror = () => {
      conn.textContent = "reconnecting…";
      conn.classList.add("offline");
    };

    es.addEventListener("order:new", (e) => {
      const order = JSON.parse(e.data);
      state.orders.set(order.id, order);
      renderOrders();
      beep();
      showToast(order);
    });

    es.addEventListener("order:update", (e) => {
      const order = JSON.parse(e.data);
      state.orders.set(order.id, order);
      renderOrders();
    });
  }

  function bindControls() {
    $("#branchFilter").addEventListener("change", (e) => {
      state.branchFilter = e.target.value;
      renderOrders();
    });
    $("#statusFilter").addEventListener("change", (e) => {
      state.statusFilter = e.target.value;
      renderOrders();
    });
    $("#soundToggle").addEventListener("click", () => {
      state.soundOn = !state.soundOn;
      localStorage.setItem("oe_admin_sound", state.soundOn ? "on" : "off");
      $("#soundToggle").textContent = `🔔 Sound: ${state.soundOn ? "On" : "Off"}`;
      if (state.soundOn) beep();
    });
  }

  async function init() {
    bindControls();
    await loadBranches();
    await loadOrders();
    connectStream();
  }

  init();
})();
