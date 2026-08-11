(() => {
  const state = {
    categories: [],
    items: [],
    branches: [],
    branchId: localStorage.getItem("oe_branch") || null,
    cart: JSON.parse(localStorage.getItem("oe_cart") || "{}"), // { itemId: qty }
    activeCategory: "all",
    vegOnly: false,
    orderType: "Delivery",
    activeOrder: JSON.parse(localStorage.getItem("oe_active_order") || "null"),
    orderStream: null
  };

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function money(n) {
    return `₹${n.toFixed ? n.toFixed(0) : n}`;
  }

  function findItem(id) {
    return state.items.find((i) => i.id === id);
  }

  function findBranch(id) {
    return state.branches.find((b) => b.id === id);
  }

  function saveCart() {
    localStorage.setItem("oe_cart", JSON.stringify(state.cart));
  }

  function cartEntries() {
    return Object.entries(state.cart)
      .filter(([, qty]) => qty > 0)
      .map(([id, qty]) => ({ item: findItem(id), qty }))
      .filter((e) => e.item);
  }

  function cartTotal() {
    return cartEntries().reduce((sum, e) => sum + e.item.price * e.qty, 0);
  }

  function cartCount() {
    return cartEntries().reduce((sum, e) => sum + e.qty, 0);
  }

  // ---------- init ----------

  async function loadMenuForBranch() {
    const res = await fetch(`/api/menu?branchId=${encodeURIComponent(state.branchId)}`);
    const menu = await res.json();
    state.categories = menu.categories;
    state.items = menu.items;

    // Drop anything the customer had queued that this branch doesn't actually serve
    const availableIds = new Set(state.items.map((i) => i.id));
    let cartChanged = false;
    Object.keys(state.cart).forEach((id) => {
      if (!availableIds.has(id)) {
        delete state.cart[id];
        cartChanged = true;
      }
    });
    if (cartChanged) saveCart();
  }

  async function init() {
    const branchesRes = await fetch("/api/branches");
    state.branches = await branchesRes.json();

    if (!state.branchId || !findBranch(state.branchId)) {
      state.branchId = state.branches[0].id;
    }

    await loadMenuForBranch();

    renderCategoryTabs();
    renderMenuGrid();
    renderBranchGrid();
    renderBranchModalList();
    updateBranchDisplays();
    updateCartUI();
    bindStaticEvents();
    restoreTracking();
  }

  // ---------- category tabs ----------

  function categoriesWithItems() {
    const present = new Set(state.items.map((i) => i.category));
    return state.categories.filter((c) => present.has(c.id));
  }

  function renderCategoryTabs() {
    const tabs = [{ id: "all", name: "All" }, ...categoriesWithItems()];
    if (!tabs.some((t) => t.id === state.activeCategory)) {
      state.activeCategory = "all";
    }
    $("#categoryTabs").innerHTML = tabs
      .map(
        (c) =>
          `<button class="category-tab ${c.id === state.activeCategory ? "active" : ""}" data-cat="${c.id}">${c.name}</button>`
      )
      .join("");

    $$(".category-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeCategory = btn.dataset.cat;
        renderCategoryTabs();
        renderMenuGrid();
      });
    });
  }

  // ---------- menu grid ----------

  function renderMenuGrid() {
    let list = state.items;
    if (state.activeCategory !== "all") {
      list = list.filter((i) => i.category === state.activeCategory);
    }
    if (state.vegOnly) {
      list = list.filter((i) => i.veg);
    }

    if (list.length === 0) {
      $("#menuGrid").innerHTML = `<p class="cart-empty">No items match this filter.</p>`;
      return;
    }

    // Showing "All": group into a labelled section per category so the menu
    // reads as distinct categories rather than one undifferentiated list.
    // Showing a single category: just the cards, the active tab already says which.
    if (state.activeCategory === "all") {
      $("#menuGrid").innerHTML = categoriesWithItems()
        .map((cat) => {
          const catItems = list.filter((i) => i.category === cat.id);
          if (catItems.length === 0) return "";
          return `
            <div class="menu-category-section">
              <h3 class="menu-category-heading">${cat.name}</h3>
              <div class="menu-grid">${catItems.map(cardHTML).join("")}</div>
            </div>`;
        })
        .join("");
    } else {
      $("#menuGrid").innerHTML = `<div class="menu-grid">${list.map(cardHTML).join("")}</div>`;
    }

    list.forEach((item) => {
      const addBtn = document.querySelector(`.add-btn[data-id="${item.id}"]`);
      if (addBtn) addBtn.addEventListener("click", () => changeQty(item.id, 1));

      const minus = document.querySelector(`.qty-minus[data-id="${item.id}"]`);
      const plus = document.querySelector(`.qty-plus[data-id="${item.id}"]`);
      if (minus) minus.addEventListener("click", () => changeQty(item.id, -1));
      if (plus) plus.addEventListener("click", () => changeQty(item.id, 1));
    });
  }

  function cardHTML(item) {
    const qty = state.cart[item.id] || 0;
    return `
      <div class="menu-card">
        ${item.popular ? '<span class="popular-badge">★ Popular</span>' : ""}
        <div class="menu-card-top">
          <div class="menu-card-emoji">${item.emoji}</div>
          <div>
            <div class="menu-card-title">
              <span class="veg-dot ${item.veg ? "" : "nonveg"}"></span>
              ${item.name}
            </div>
          </div>
        </div>
        <div class="menu-card-desc">${item.description}</div>
        <div class="menu-card-bottom">
          <span class="menu-price">${money(item.price)}</span>
          ${
            qty > 0
              ? `<div class="qty-stepper">
                  <button class="qty-minus" data-id="${item.id}">−</button>
                  <span>${qty}</span>
                  <button class="qty-plus" data-id="${item.id}">+</button>
                </div>`
              : `<button class="add-btn" data-id="${item.id}">Add</button>`
          }
        </div>
      </div>`;
  }

  function changeQty(itemId, delta) {
    const current = state.cart[itemId] || 0;
    const next = Math.max(0, current + delta);
    if (next === 0) delete state.cart[itemId];
    else state.cart[itemId] = next;
    saveCart();
    renderMenuGrid();
    updateCartUI();
  }

  // ---------- branches ----------

  function branchInfoHTML(b, extra = "") {
    return `
      <h3 style="margin:0 0 4px">${b.name}</h3>
      <p>${b.address}</p>
      <p>📞 ${b.phone}</p>
      <p>🕚 ${b.hours}</p>
      ${b.note ? `<p><em>${b.note}</em></p>` : ""}
      ${extra}`;
  }

  function renderBranchGrid() {
    $("#branchGrid").innerHTML = state.branches
      .map(
        (b) => `
      <div class="branch-card">
        ${branchInfoHTML(b)}
        <button class="branch-select-btn ${b.id === state.branchId ? "selected" : ""}" data-branch="${b.id}">
          ${b.id === state.branchId ? "✓ Selected" : "Order from here"}
        </button>
      </div>`
      )
      .join("");

    $$(".branch-select-btn").forEach((btn) => {
      btn.addEventListener("click", () => selectBranch(btn.dataset.branch));
    });
  }

  function renderBranchModalList() {
    $("#branchModalList").innerHTML = state.branches
      .map(
        (b) => `
      <div class="branch-modal-item">
        <div>${branchInfoHTML(b)}</div>
        <button class="branch-select-btn ${b.id === state.branchId ? "selected" : ""}" data-branch="${b.id}">
          ${b.id === state.branchId ? "✓" : "Select"}
        </button>
      </div>`
      )
      .join("");

    $$("#branchModalList .branch-select-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectBranch(btn.dataset.branch);
        closeModal("branchModal");
      });
    });
  }

  async function selectBranch(id) {
    if (id === state.branchId) return;
    state.branchId = id;
    localStorage.setItem("oe_branch", id);

    await loadMenuForBranch();

    renderCategoryTabs();
    renderMenuGrid();
    renderBranchGrid();
    renderBranchModalList();
    updateBranchDisplays();
    updateCartUI();
  }

  function updateBranchDisplays() {
    const b = findBranch(state.branchId);
    if (!b) return;
    $("#currentBranchLabel").textContent = b.name.replace(/^Oven X?press - /, "");
    $("#footerContact").textContent = `${b.name} · ${b.phone} · ${b.address}`;
    $("#footerHours").textContent = b.hours;
    $("#checkoutBranch").textContent = b.name;
  }

  // ---------- cart sidebar ----------

  function updateCartUI() {
    const entries = cartEntries();
    $("#cartCount").textContent = cartCount();

    $("#cartItems").innerHTML =
      entries
        .map(
          (e) => `
        <div class="cart-item">
          <div>
            <div class="cart-item-name">${e.item.emoji} ${e.item.name}</div>
            <div class="cart-item-price">${money(e.item.price)} × ${e.qty} = ${money(e.item.price * e.qty)}</div>
          </div>
          <div class="qty-stepper">
            <button class="qty-minus" data-id="${e.item.id}">−</button>
            <span>${e.qty}</span>
            <button class="qty-plus" data-id="${e.item.id}">+</button>
          </div>
        </div>`
        )
        .join("") || `<p class="cart-empty">Your cart is empty.<br>Add something tasty!</p>`;

    $$("#cartItems .qty-minus").forEach((btn) => btn.addEventListener("click", () => changeQty(btn.dataset.id, -1)));
    $$("#cartItems .qty-plus").forEach((btn) => btn.addEventListener("click", () => changeQty(btn.dataset.id, 1)));

    const total = cartTotal();
    $("#cartTotal").textContent = money(total);
    $("#checkoutBtn").disabled = entries.length === 0;

    $("#checkoutTotal").textContent = money(total);
  }

  // ---------- modals ----------

  function openModal(id) {
    $(`#${id}`).classList.remove("hidden");
  }
  function closeModal(id) {
    $(`#${id}`).classList.add("hidden");
  }

  // ---------- checkout ----------

  function setOrderType(type) {
    state.orderType = type;
    $$(".order-type-btn").forEach((b) => b.classList.toggle("active", b.dataset.type === type));
    $('input[name="orderType"]').value = type;

    const addressField = $("#addressField");
    const paymentNote = $("#paymentNote");
    if (type === "Delivery") {
      addressField.style.display = "flex";
      addressField.querySelector("textarea").required = true;
      paymentNote.textContent = "💵 Pay by cash or UPI when your order is delivered.";
    } else {
      addressField.style.display = "none";
      addressField.querySelector("textarea").required = false;
      paymentNote.textContent = "🏬 Pay at the counter when you pick up your order.";
    }
  }

  async function submitOrder(e) {
    e.preventDefault();
    const form = e.target;
    const errorEl = $("#checkoutError");
    errorEl.classList.add("hidden");

    const entries = cartEntries();
    if (entries.length === 0) return;

    const payload = {
      customer: {
        name: form.name.value.trim(),
        phone: form.phone.value.trim()
      },
      orderType: state.orderType,
      branchId: state.branchId,
      address: form.address.value.trim(),
      notes: form.notes.value.trim(),
      cart: entries.map((e) => ({ id: e.item.id, qty: e.qty }))
    };

    const btn = $("#placeOrderBtn");
    btn.disabled = true;
    btn.textContent = "Placing order...";

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Something went wrong. Please try again.");
      }

      // success
      state.cart = {};
      saveCart();
      renderMenuGrid();
      updateCartUI();
      closeModal("checkoutModal");
      $("#cartOverlay").classList.add("hidden");

      if (window.Notification && Notification.permission === "default") {
        Notification.requestPermission().catch(() => {});
      }
      startTracking(data);
      openModal("confirmModal");

      form.reset();
      setOrderType("Delivery");
    } catch (err) {
      errorEl.textContent = err.message;
      errorEl.classList.remove("hidden");
    } finally {
      btn.disabled = false;
      btn.textContent = "Place Order";
    }
  }

  // ---------- live order tracking ----------

  const STATUS_MESSAGES = {
    New: "has been received by the restaurant.",
    Accepted: "has been accepted by the restaurant!",
    Preparing: "is being prepared.",
    Ready: "is ready!",
    Completed: "is complete. Enjoy your meal!",
    Cancelled: "has been cancelled."
  };

  function beep() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = 720;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } catch {
      /* audio not available */
    }
  }

  function showOrderToast(order) {
    const el = document.createElement("div");
    el.className = "toast";
    el.innerHTML = `🔔 <strong>${order.orderNumber}</strong> ${STATUS_MESSAGES[order.status] || `is now ${order.status}.`}`;
    $("#toastHost").appendChild(el);
    setTimeout(() => el.remove(), 7000);

    if (window.Notification && Notification.permission === "granted") {
      new Notification(`Order ${order.orderNumber}`, {
        body: STATUS_MESSAGES[order.status] || `Status: ${order.status}`
      });
    }
  }

  function renderConfirmModal(order) {
    $("#confirmOrderNumber").textContent = order.orderNumber;
    $("#confirmBranch").textContent = order.branchName;
    $("#confirmStatus").textContent = order.status;
    $("#confirmTitle").textContent = order.status === "New" ? "Order sent to the restaurant!" : `Order ${order.status}!`;
    $("#confirmIcon").textContent = order.status === "Cancelled" ? "❌" : "✅";
    $("#confirmPayment").textContent =
      order.orderType === "Delivery"
        ? "💵 Pay by cash or UPI when your order is delivered."
        : "🏬 Pay at the counter when you pick up your order.";
    $("#confirmTotal").textContent = money(order.total);
  }

  function updateTrackerPill(order) {
    const pill = $("#orderTrackerPill");
    pill.classList.remove("hidden");
    $("#trackerText").textContent = `${order.orderNumber} · ${order.status}`;
    $("#trackerDot").className = `tracker-dot status-${order.status}`;
  }

  function hideTracker() {
    if (state.orderStream) {
      state.orderStream.close();
      state.orderStream = null;
    }
    state.activeOrder = null;
    localStorage.removeItem("oe_active_order");
    $("#orderTrackerPill").classList.add("hidden");
  }

  function connectOrderStream(orderId) {
    if (state.orderStream) state.orderStream.close();

    const es = new EventSource(`/api/orders/${orderId}/stream`);
    state.orderStream = es;

    es.addEventListener("order:update", (e) => {
      const order = JSON.parse(e.data);
      const previousStatus = state.activeOrder ? state.activeOrder.status : null;

      state.activeOrder = order;
      localStorage.setItem("oe_active_order", JSON.stringify(order));
      updateTrackerPill(order);
      if (!$("#confirmModal").classList.contains("hidden")) {
        renderConfirmModal(order);
      }

      if (previousStatus && previousStatus !== order.status) {
        beep();
        showOrderToast(order);
        renderConfirmModal(order);
        openModal("confirmModal");
      }
    });
  }

  function startTracking(order) {
    state.activeOrder = order;
    localStorage.setItem("oe_active_order", JSON.stringify(order));
    renderConfirmModal(order);
    updateTrackerPill(order);
    connectOrderStream(order.id);
  }

  function restoreTracking() {
    if (!state.activeOrder) return;
    renderConfirmModal(state.activeOrder);
    updateTrackerPill(state.activeOrder);
    connectOrderStream(state.activeOrder.id);
  }

  // ---------- static events ----------

  function bindStaticEvents() {
    $("#cartBtn").addEventListener("click", () => $("#cartOverlay").classList.remove("hidden"));
    $("#closeCart").addEventListener("click", () => $("#cartOverlay").classList.add("hidden"));
    $("#cartOverlay").addEventListener("click", (e) => {
      if (e.target.id === "cartOverlay") $("#cartOverlay").classList.add("hidden");
    });

    $("#branchPickerBtn").addEventListener("click", () => openModal("branchModal"));

    $$(".modal-close[data-close]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(btn.dataset.close));
    });
    $$(".modal-overlay").forEach((overlay) => {
      overlay.addEventListener("click", (e) => {
        if (e.target === overlay) overlay.classList.add("hidden");
      });
    });

    $("#vegOnly").addEventListener("change", (e) => {
      state.vegOnly = e.target.checked;
      renderMenuGrid();
    });

    $("#checkoutBtn").addEventListener("click", () => {
      $("#cartOverlay").classList.add("hidden");
      setOrderType(state.orderType);
      openModal("checkoutModal");
    });

    $$(".order-type-btn").forEach((btn) => {
      btn.addEventListener("click", () => setOrderType(btn.dataset.type));
    });

    $("#checkoutForm").addEventListener("submit", submitOrder);

    $("#confirmCloseBtn").addEventListener("click", () => closeModal("confirmModal"));

    $(".tracker-body").addEventListener("click", () => {
      if (state.activeOrder) {
        renderConfirmModal(state.activeOrder);
        openModal("confirmModal");
      }
    });
    $("#trackerDismiss").addEventListener("click", (e) => {
      e.stopPropagation();
      hideTracker();
    });
  }

  init();
})();
