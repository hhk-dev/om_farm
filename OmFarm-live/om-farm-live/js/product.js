/* Product page: product.html?id=ubtan */
(function () {
  const { PRODUCTS, ING, t, $, L, esc, skinKey, find, photo, price, card, buyLink, CFG } = window.OM;
  const fixed = document.body.dataset.soap;      // set on the ready-made pages in soap/
  const p = find(fixed || new URLSearchParams(location.search).get("id"));
  const box = $("#product");
  let qty = 1;

  function render() {
    if (!p) {                                       // wrong or old link
      box.innerHTML = `<h1>${t("notFound")}</h1><p><a class="btn" href="shop.html">${t("backShop")}</a></p>`;
      return;
    }
    const name = esc(L(p.name));
    /* Same skin type first, then others, three in all */
    const related = PRODUCTS.filter((x) => x.id !== p.id)
      .sort((a, b) => Number(b.skin === p.skin) - Number(a.skin === p.skin)).slice(0, 3);
    const images = [p.image, ...(p.gallery || [])].filter(Boolean);

    box.innerHTML = `
      <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">${t("navHome")}</a> / <a href="shop.html">${t("navShop")}</a> / <span aria-current="page">${name}</span></nav>
      <div class="pd">
        <div class="pd-gallery">
          <div class="pd-main">${photo(p, true)}</div>
          ${images.length > 1 ? `<div class="thumbs">${images.map((src) => `<button type="button" data-img="${esc(src)}"><img src="${esc(src)}" alt="" width="80" height="100"></button>`).join("")}</div>` : ""}
        </div>
        <div>
          <p class="card-skin">${t(skinKey[p.skin])}${p.bestSeller ? ` · ${t("bestBadge")}` : ""}</p>
          <h1>${name}</h1>
          <p>${esc(L(p.desc))}</p>
          ${price(p)}
          <p class="field"><span>${t("weight")}</span> <span class="chip" aria-current="true">${p.weight}</span></p>
          <div class="field"><label for="qty">${t("qty")}</label>
            <div class="stepper">
              <button type="button" data-step="-1" aria-label="${t("decrease")}">−</button>
              <input id="qty" type="number" min="1" max="99" value="${qty}" inputmode="numeric">
              <button type="button" data-step="1" aria-label="${t("increase")}">+</button>
            </div>
          </div>
          <div class="card-actions pd-actions">
            <button type="button" class="btn btn-outline" data-add="${p.id}" data-qty-from="#qty">${t("addCart")}</button>
            <a class="btn" id="buy" href="${buyLink(p, qty)}">${t("buyNow")}</a>
          </div>
          <p class="sub">${t("deliveryNote")}</p>
          <h2 class="small">${t("ingredientsLabel")}</h2>
          ${p.ingredients.length
            ? `<ul class="pills">${p.ingredients.map((k) => `<li>${esc(L(ING[k]))}</li>`).join("")}</ul>`
            : `<p>${t("ingredientsSoon")}</p>`}
          ${p.usage ? `<h2 class="small">${t("howTitle")}</h2><p>${esc(L(p.usage))}</p>`
            : CFG.showPlaceholders ? `<h2 class="small">${t("howTitle")}</h2><p class="placeholder">${t("howPh")}</p>` : ""}
        </div>
      </div>
      <h2 class="related-title">${t("relatedTitle")}</h2>
      <div class="grid">${related.map(card).join("")}</div>`;
    if (!fixed) document.title = `${L(p.name)} (${p.weight}) | OM FARM`;
  }

  /* Keep quantity between 1 and 99 and refresh the Buy Now link */
  function setQty(value) {
    qty = Math.min(99, Math.max(1, Math.floor(value) || 1));
    $("#qty").value = qty;
    $("#buy").href = buyLink(p, qty);
  }
  box.addEventListener("click", (e) => {
    const step = e.target.closest("[data-step]");
    if (step) setQty(qty + Number(step.dataset.step));
    const thumb = e.target.closest("[data-img]");
    if (thumb) box.querySelector(".pd-main img").src = thumb.dataset.img;
  });
  box.addEventListener("change", (e) => { if (e.target.id === "qty") setQty(Number(e.target.value)); });

  if (p && !fixed) {   /* details for search engines (the soap/ pages have their own) */
    document.querySelector('meta[name="description"]').content = `${p.name.en}, ${p.weight}, ₹${p.price}. ${p.desc.en}`;
    const ld = document.createElement("script");
    ld.type = "application/ld+json";
    ld.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "Product", name: p.name.en, description: p.desc.en,
      image: new URL(p.image, document.baseURI).href, brand: { "@type": "Brand", name: "OM FARM" },
      offers: { "@type": "Offer", price: p.price, priceCurrency: "INR" } });
    document.head.appendChild(ld);
  }

  document.addEventListener("omfarm:lang", render);
  window.I18N.apply();
})();
