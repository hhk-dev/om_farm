/* Homepage: best seller, a few more soaps, ingredient links */
(function () {
  const { PRODUCTS, t, $, L, esc, photo, price, card, buyLink, pageLink } = window.OM;
  const best = PRODUCTS.find((p) => p.bestSeller);
  const shortName = (p) => L(p.name).replace(/\s*\(.*?\)/, "").replace(/\s*(Soap|સાબુ)$/, "");

  /* The hero photo shows Ubtan. If another soap becomes the best seller, show that one. */
  const heroImage = $(".hero-photo img");
  if (best && best.id !== "ubtan" && best.image) { heroImage.src = best.image; heroImage.alt = `OM FARM ${best.name.en}`; }
  if (!best) { $(".hero-photo figcaption").hidden = true; $("#best-seller").closest("section").hidden = true; }

  /* Festival and other offers added in the dashboard */
  function renderOffers() {
    const d = new Date();
    const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const live = (window.OMFARM_OFFERS || []).filter((o) => o.active && (!o.until || o.until >= today));
    $("#offer-list").innerHTML = live.map((o) => `
      <div class="offer">
        <h2>${esc(L(o.title))}</h2>
        <p>${esc(L(o.text))}</p>
        <a class="btn btn-gold" href="${window.OM.waLink(`${t("waAsk")} (${L(o.title)})`)}" target="_blank" rel="noopener">${t("offerCta")}</a>
      </div>`).join("");
    $("#offer-default").hidden = live.length > 0;
  }

  function render() {
    if (best) $("#best-seller").innerHTML = `
      <div class="best-photo">${photo(best)}</div>
      <div class="best-info">
        <p class="eyebrow">${t("bestEyebrow")}</p>
        <h2>${t("bestTitle")}</h2>
        <h3><a href="${pageLink(best)}">${esc(L(best.name))}</a></h3>
        <p>${esc(L(best.desc))}</p>
        ${price(best)}
        <div class="card-actions">
          <button type="button" class="btn btn-outline" data-add="${best.id}">${t("addCart")}</button>
          <a class="btn" href="${buyLink(best)}">${t("buyNow")}</a>
        </div>
      </div>`;

    renderOffers();
    document.querySelectorAll("[data-match]").forEach((el) => {
      el.textContent = PRODUCTS.filter((p) => p.skin === el.dataset.match).map(shortName).join(" · ");
    });

    $("#product-grid").innerHTML = PRODUCTS.filter((p) => !p.bestSeller).slice(0, 4).map(card).join("");

    /* "Found in:" list under each ingredient picture */
    document.querySelectorAll("[data-uses]").forEach((el) => {
      const keys = el.dataset.uses.split(" ");
      const names = PRODUCTS.filter((p) => p.ingredients.some((k) => keys.includes(k))).map((p) => L(p.name));
      el.textContent = `${t("usedIn")} ${names.join(", ")}`;
      el.closest("figure").hidden = !names.length;     // no soap uses it any more
    });
  }

  document.addEventListener("omfarm:lang", render);
  window.I18N.apply();
})();
