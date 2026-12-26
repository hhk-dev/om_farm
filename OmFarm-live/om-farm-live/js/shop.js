/* Shop page: search, filters, sorting, new arrivals */
(function () {
  const { PRODUCTS, ING, t, $, L, skinKey, card, pageLink, CFG } = window.OM;
  const params = new URLSearchParams(location.search);
  const state = {                                   // what the visitor has chosen
    skin: skinKey[params.get("skin")] ? params.get("skin") : "all",
    q: params.get("q") || "",
    sort: "featured",
    best: false
  };

  /* Everything a visitor might type: names and ingredients in both languages */
  const searchText = (p) => [p.name.en, p.name.gu, ...p.ingredients.flatMap((k) => [ING[k].en, ING[k].gu])].join(" ").toLowerCase();

  function visible() {
    const words = state.q.toLowerCase().split(/\s+/).filter(Boolean);
    const list = PRODUCTS.filter((p) =>
      (state.skin === "all" || p.skin === state.skin) &&
      (!state.best || p.bestSeller) &&
      words.every((w) => searchText(p).includes(w)));
    if (state.sort === "low") list.sort((a, b) => a.price - b.price);
    if (state.sort === "high") list.sort((a, b) => b.price - a.price);
    if (state.sort === "name") list.sort((a, b) => L(a.name).localeCompare(L(b.name), window.I18N.lang));
    return list;
  }

  function render() {
    const list = visible();
    $("#product-grid").innerHTML = list.map(card).join("");
    $("#empty").hidden = list.length > 0;
    $("#result-count").textContent = `${t("showing")}: ${list.length}`;
    document.querySelectorAll("[data-skin]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.skin === state.skin)));
    $("#best-only").setAttribute("aria-pressed", String(state.best));
  }

  function renderNew() {
    const fresh = PRODUCTS.filter((p) => p.isNew);
    $("#new-grid").innerHTML = fresh.map(card).join("");
    $("#new-ph").hidden = fresh.length > 0 || !CFG.showPlaceholders;
    $("#new-section").hidden = !fresh.length && !CFG.showPlaceholders;
  }

  $("#search").value = state.q;
  $("#search").addEventListener("input", (e) => { state.q = e.target.value; render(); });
  $("#sort").addEventListener("change", (e) => { state.sort = e.target.value; render(); });
  $("#best-only").addEventListener("click", () => { state.best = !state.best; render(); });
  document.querySelectorAll("[data-skin]").forEach((b) => b.addEventListener("click", () => { state.skin = b.dataset.skin; render(); }));
  $("#reset").addEventListener("click", () => {
    Object.assign(state, { skin: "all", q: "", sort: "featured", best: false });
    $("#search").value = ""; $("#sort").value = "featured"; render();
  });

  /* Product list for search engines */
  const ld = document.createElement("script");
  ld.type = "application/ld+json";
  ld.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "ItemList",
    itemListElement: PRODUCTS.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name.en, url: new URL(pageLink(p), location.href).href })) });
  document.head.appendChild(ld);

  document.addEventListener("omfarm:lang", () => { render(); renderNew(); document.title = `${t("shopTitle")} | OM FARM`; });
  window.I18N.apply();
})();
