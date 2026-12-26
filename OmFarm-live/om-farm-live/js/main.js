/* Shared by every page: helpers, product card, add to cart, menu, language */
(function () {
  const CFG = window.OMFARM_CONFIG;
  const PRODUCTS = window.OMFARM_PRODUCTS;
  const ING = window.OMFARM_INGREDIENTS;
  const t = window.I18N.t;
  const $ = (s) => document.querySelector(s);
  const L = (obj) => obj[window.I18N.lang];          // pick current language
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const skinKey = { dry: "skinDry", dull: "skinDull", gentle: "skinGentle", oily: "skinOily" };
  const find = (id) => PRODUCTS.find((p) => p.id === id);
  const pageLink = (p) => `product.html?id=${encodeURIComponent(p.id)}`;

  /* ---------- WhatsApp ---------- */
  const waLink = (text) => `https://wa.me/${CFG.whatsapp}?text=${encodeURIComponent(text)}`;
  /* "Buy Now" opens checkout with just this soap; the cart is left as it is */
  const buyLink = (p, qty = 1) => `checkout.html?buy=${encodeURIComponent(p.id)}&qty=${qty}`;

  /* ---------- Product card ---------- */
  function photo(p, eager) {
    return p.image
      ? `<img src="${esc(p.image)}" alt="${esc(L(p.name))} - OM FARM" width="600" height="750"${eager ? "" : ' loading="lazy"'}>`
      : `<div class="no-photo"><img src="images/logo/om-logo.png" alt="" width="72" height="72"><span>${t("photoSoon")}</span></div>`;
  }
  const price = (p) => `<p class="price"><strong>₹${p.price}</strong>${p.mrp ? ` <s>MRP ₹${p.mrp}</s>` : ""} <span>${p.weight}</span></p>`;
  const ingredientText = (p, limit) => p.ingredients.slice(0, limit).map((k) => L(ING[k])).join(", ");

  function card(p) {
    return `
    <article class="card">
      <a class="card-photo" href="${pageLink(p)}" tabindex="-1">${photo(p)}${p.bestSeller ? `<span class="badge">${t("bestBadge")}</span>` : ""}</a>
      <div class="card-body">
        <p class="card-skin">${t(skinKey[p.skin])}</p>
        <h3><a href="${pageLink(p)}">${esc(L(p.name))}</a></h3>
        <p class="card-desc">${esc(L(p.desc))}</p>
        <p class="card-ing">${p.ingredients.length ? esc(ingredientText(p, 3)) : t("ingredientsSoon")}</p>
        ${price(p)}
        <a class="link-btn" href="${pageLink(p)}">${t("details")}</a>
        <div class="card-actions">
          <button type="button" class="btn btn-outline" data-add="${p.id}">${t("addCart")}</button>
          <a class="btn" href="${buyLink(p)}">${t("buyNow")}</a>
        </div>
      </div>
    </article>`;
  }

  /* ---------- "Added to cart" message ---------- */
  let toastTimer;
  function toast(msg) {
    const el = $("#toast");
    el.innerHTML = `<span>${esc(msg)}</span> <a href="cart.html">${t("viewCart")}</a>`;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 3500);
  }

  /* ---------- Events ---------- */
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-add],[data-lang],#menu-btn,#nav a");
    if (!el) return;
    if (el.dataset.add) {
      const input = el.dataset.qtyFrom && $(el.dataset.qtyFrom);
      window.Cart.add(el.dataset.add, input ? Number(input.value) : 1);
      toast(`${L(find(el.dataset.add).name)} ${t("added")}`);
    } else if (el.dataset.lang) window.I18N.set(el.dataset.lang);
    else if (el.id === "menu-btn") {
      const open = $("#nav").classList.toggle("open");
      el.setAttribute("aria-expanded", String(open));
    } else {                                   // a menu link was chosen
      $("#nav").classList.remove("open");
      $("#menu-btn").setAttribute("aria-expanded", "false");
    }
  });
  const newsForm = $("#news-form");
  if (newsForm) newsForm.addEventListener("submit", (e) => { e.preventDefault(); $("#news-msg").textContent = t("newsSoon"); });

  function updateCount() { $("#cart-count").textContent = window.Cart.count(); }
  document.addEventListener("omfarm:cart", updateCount);
  window.addEventListener("storage", updateCount);
  document.addEventListener("omfarm:lang", () => {
    document.querySelectorAll("[data-wa]").forEach((a) => { a.href = waLink(t("waAsk")); });
    if (newsForm) $("#news-msg").textContent = "";
    const { title, titleGu } = document.body.dataset;          // pages with fixed titles
    if (title) document.title = window.I18N.lang === "gu" ? titleGu : title;
  });

  /* ---------- Start ---------- */
  document.querySelectorAll("[data-placeholder]").forEach((el) => { el.hidden = !CFG.showPlaceholders; });
  if (CFG.instagram) { const a = $("#instagram"); a.href = CFG.instagram; a.hidden = false; $("#instagram-ph").remove(); }
  $("#year").textContent = new Date().getFullYear();
  updateCount();

  /* Tools the page scripts reuse */
  window.OM = { CFG, PRODUCTS, ING, t, $, L, esc, skinKey, find, pageLink, buyLink, waLink, photo, price, card };
})();
