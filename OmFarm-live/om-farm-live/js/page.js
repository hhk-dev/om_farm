/* For pages with no special behaviour: just apply the chosen language */
const gallery = document.querySelector(".gallery");
if (gallery) {                                   // About page: first four soaps with a photo
  const { PRODUCTS, esc, pageLink } = window.OM;
  gallery.innerHTML = PRODUCTS.filter((p) => p.image).slice(0, 4).map((p) =>
    `<a href="${pageLink(p)}"><img src="${esc(p.image)}" alt="OM FARM ${esc(p.name.en)}" width="600" height="750" loading="lazy"></a>`).join("");
}
window.I18N.apply();
