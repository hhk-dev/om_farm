/* Cart storage. Saves only product ids and quantities; prices always come from products.js */
(function () {
  const KEY = "omfarm_cart";
  let memory = {};   // used if the browser blocks localStorage

  function read() {
    let raw = memory;
    try { raw = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { /* use memory */ }
    const clean = {};
    Object.keys(raw).forEach((id) => {
      const qty = Math.floor(Number(raw[id]));
      if (window.OMFARM_PRODUCTS.some((p) => p.id === id) && qty > 0) clean[id] = Math.min(qty, 99);
    });
    return clean;
  }

  function write(cart) {
    memory = cart;
    try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) { /* ignore */ }
    document.dispatchEvent(new CustomEvent("omfarm:cart"));
  }

  const lines = () => Object.entries(read()).map(([id, qty]) => ({
    product: window.OMFARM_PRODUCTS.find((p) => p.id === id), qty
  }));

  window.Cart = {
    lines,
    add(id, qty = 1) { const c = read(); c[id] = Math.min(99, (c[id] || 0) + Math.max(1, Math.floor(qty) || 1)); write(c); },
    setQty(id, qty) { const c = read(); if (!c[id]) return; c[id] = Math.min(99, Math.max(1, Math.floor(qty) || 1)); write(c); },
    remove(id) { const c = read(); delete c[id]; write(c); },
    count: () => lines().reduce((n, l) => n + l.qty, 0),
    total: () => lines().reduce((n, l) => n + l.qty * l.product.price, 0)
  };
})();
