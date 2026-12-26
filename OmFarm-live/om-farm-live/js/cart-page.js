/* Cart page: list, quantity buttons, totals */
(function () {
  const { PRODUCTS, t, $, L, esc, photo, card, pageLink } = window.OM;
  const Cart = window.Cart;

  function row(l) {
    const p = l.product;
    return `
    <li class="cart-row">
      <a href="${pageLink(p)}" class="cart-thumb">${photo(p, true)}</a>
      <div class="cart-info">
        <h3><a href="${pageLink(p)}">${esc(L(p.name))}</a></h3>
        <p>${p.weight} · ₹${p.price} ${t("each")}</p>
        <div class="stepper">
          <button type="button" data-id="${p.id}" data-step="-1" aria-label="${t("decrease")}"${l.qty <= 1 ? " disabled" : ""}>−</button>
          <input type="number" min="1" max="99" value="${l.qty}" data-id="${p.id}" inputmode="numeric" aria-label="${t("qty")}: ${esc(L(p.name))}">
          <button type="button" data-id="${p.id}" data-step="1" aria-label="${t("increase")}"${l.qty >= 99 ? " disabled" : ""}>+</button>
        </div>
      </div>
      <div class="cart-end">
        <strong>₹${l.qty * p.price}</strong>
        <button type="button" class="link-btn" data-id="${p.id}" data-delete>${t("remove")}</button>
      </div>
    </li>`;
  }

  function render() {
    const lines = Cart.lines();
    $("#cart-empty").hidden = lines.length > 0;
    $("#cart-full").hidden = lines.length === 0;

    /* remember which button had keyboard focus, because the list is redrawn */
    const a = document.activeElement;
    const focus = a && a.dataset && a.dataset.id ? `${a.tagName.toLowerCase()}[data-id="${a.dataset.id}"]${a.dataset.step ? `[data-step="${a.dataset.step}"]` : ""}` : "";

    $("#cart-items").innerHTML = lines.map(row).join("");
    if (focus && $(focus)) $(focus).focus();

    const total = Cart.total();
    const saving = lines.reduce((n, l) => n + l.qty * Math.max(0, (l.product.mrp || l.product.price) - l.product.price), 0);
    $("#sum-items").textContent = Cart.count();
    $("#sum-subtotal").textContent = `₹${total}`;
    $("#sum-total").textContent = `₹${total}`;
    $("#sum-saving").textContent = saving ? `${t("youSave")}: ₹${saving}` : "";

    const inCart = lines.map((l) => l.product.id);
    const others = PRODUCTS.filter((p) => !inCart.includes(p.id)).slice(0, 3);
    $("#suggest").hidden = others.length === 0;
    $("#suggest-grid").innerHTML = others.map(card).join("");
  }

  const items = $("#cart-items");
  items.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-id]");
    if (!b) return;
    if (b.hasAttribute("data-delete")) return Cart.remove(b.dataset.id);
    const line = Cart.lines().find((l) => l.product.id === b.dataset.id);
    if (line) Cart.setQty(b.dataset.id, line.qty + Number(b.dataset.step));
  });
  items.addEventListener("change", (e) => {
    if (e.target.matches("input[data-id]")) Cart.setQty(e.target.dataset.id, Number(e.target.value));
  });

  document.addEventListener("omfarm:cart", render);     // a change on this page
  window.addEventListener("storage", render);           // a change in another tab
  document.addEventListener("omfarm:lang", () => { render(); document.title = `${t("cartTitle")} | OM FARM`; });
  window.I18N.apply();
})();
