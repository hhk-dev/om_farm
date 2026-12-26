/* Ingredients page */
(function () {
  const { PRODUCTS, t, $, L, esc, pageLink } = window.OM;
  function render() {
    const soapsWith = (c) => PRODUCTS.filter((p) => p.ingredients.some((k) => c.keys.includes(k)));
    $("#ing-cards").innerHTML = window.OMFARM_INGREDIENT_CARDS.filter((c) => soapsWith(c).length).map((c) => {
      const soaps = soapsWith(c);
      const picture = c.image
        ? `<img src="${c.image}" alt="${esc(L(c.name))}" width="320" height="320" loading="lazy">`
        : `<div class="ing-empty"><img src="images/logo/om-logo.png" alt="" width="56" height="56"><span>${t("photoSoon")}</span></div>`;
      return `<figure>${picture}<figcaption><h2>${esc(L(c.name))}</h2><p>${esc(L(c.desc))}</p>
        <p class="uses">${t("usedIn")} ${soaps.map((p) => `<a href="${pageLink(p)}">${esc(L(p.name))}</a>`).join(", ")}</p></figcaption></figure>`;
    }).join("");
  }
  document.addEventListener("omfarm:lang", render);
  window.I18N.apply();
})();
