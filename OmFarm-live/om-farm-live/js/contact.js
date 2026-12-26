/* Contact page: the form opens WhatsApp (the website has no server to receive messages) */
(function () {
  const { CFG, t, $, waLink } = window.OM;
  const fields = { "c-name": "errName", "c-message": "errMessage" };
  let tried = false;

  function validate() {
    let first = null;
    Object.keys(fields).forEach((id) => {
      const input = $("#" + id);
      const bad = input.value.trim().length < 2;
      input.setAttribute("aria-invalid", String(bad));
      $("#" + id + "-error").textContent = bad ? t(fields[id]) : "";
      if (bad && !first) first = input;
    });
    return first;
  }
  $("#contact-form").addEventListener("submit", (e) => {
    e.preventDefault();
    tried = true;
    const bad = validate();
    if (bad) return bad.focus();
    const text = `${t("waContact")}\n${t("fName")}: ${$("#c-name").value.trim()}\n${$("#c-message").value.trim()}`;
    window.open(waLink(text), "_blank", "noopener");
  });
  $("#contact-form").addEventListener("input", () => { if (tried) validate(); });

  /* Social links and map come from the settings at the top of products.js */
  const links = [["Instagram", CFG.instagram], ["Facebook", CFG.facebook], ["Email", CFG.email && "mailto:" + CFG.email]].filter((x) => x[1]);
  links.forEach(([label, href]) => {
    const li = document.createElement("li");
    const a = Object.assign(document.createElement("a"), { textContent: label, href, target: "_blank", rel: "noopener", className: "chip" });
    li.appendChild(a); $("#social").appendChild(li);
  });
  if (links.length) $("#social-ph").remove();
  if (CFG.mapEmbed) {
    const frame = Object.assign(document.createElement("iframe"), { src: CFG.mapEmbed, title: "Google Map", loading: "lazy" });
    $("#map").replaceChildren(frame);
  } else if (!CFG.showPlaceholders) $("#map").hidden = true;

  document.addEventListener("omfarm:lang", () => { if (tried) validate(); });
  window.I18N.apply();
})();
