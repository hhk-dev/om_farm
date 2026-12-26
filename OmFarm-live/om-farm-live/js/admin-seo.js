/* ==========================================================================
   Makes the files that help people find the website:
   soap/<name>.html (one per soap, with its own title and photo preview),
   sitemap.xml and robots.txt. They come from the published products.js.
   ========================================================================== */
(function () {
  const { $, esc, zip, download } = window.Admin;
  const KEY = "omfarm_site";
  const PAGES = ["index.html", "shop.html", "about.html", "ingredients.html", "contact.html", "faq.html",
    "policies/shipping.html", "policies/returns.html", "policies/privacy.html", "policies/terms.html"];

  /* Cloudflare Pages serves addresses without ".html", so list them that way */
  function address(site, path) {
    let clean = path === "index.html" ? "" : path;
    if (new URL(site).hostname.endsWith(".pages.dev")) clean = clean.replace(/\.html$/, "");
    return `${site}/${clean}`;
  }

  function soapPage(site, p) {
    const url = address(site, `soap/${p.id}.html`);
    const title = `${p.name.en} (${p.weight}) | Handmade Soap, Ahmedabad | OM FARM`;
    const text = `${p.name.en}, ${p.weight}, ₹${p.price}. ${p.desc.en}`;
    const image = `${site}/${p.image || "images/logo/om-logo.png"}`;
    const data = { "@context": "https://schema.org", "@type": "Product", name: p.name.en, description: p.desc.en, image, url,
      brand: { "@type": "Brand", name: "OM FARM" }, offers: { "@type": "Offer", price: p.price, priceCurrency: "INR", url } };
    const scripts = ["data/products", "lang/en", "lang/gu", "i18n", "cart", "layout", "main", "product"];
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <base href="../">
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(text)}">
  <link rel="canonical" href="${esc(url)}">
  <meta property="og:type" content="product">
  <meta property="og:title" content="${esc(`${p.name.en} | OM FARM`)}">
  <meta property="og:description" content="${esc(text)}">
  <meta property="og:url" content="${esc(url)}">
  <meta property="og:image" content="${esc(image)}">
  <meta name="theme-color" content="#244D2B">
  <link rel="icon" href="images/logo/om-logo.png" type="image/png">
  <link rel="stylesheet" href="css/style.css">
  <link rel="stylesheet" href="css/responsive.css">
  <script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>
</head>
<body data-soap="${esc(p.id)}" data-title="${esc(title)}" data-title-gu="${esc(`${p.name.gu} (${p.weight}) | ઓમ ફાર્મ`)}">
  <a class="skip" href="soap/${esc(p.id)}.html#main" data-i18n="skip">Skip to content</a>
  <noscript><p class="placeholder">Please turn on JavaScript, or order on WhatsApp: +91 99741 73126</p></noscript>
  <main id="main">
    <div class="wrap section" id="product">
      <h1>${esc(p.name.en)}</h1>
      <img src="${esc(p.image || "images/logo/om-logo.png")}" alt="${esc(p.name.en)} - OM FARM" width="600" height="750">
      <p>${esc(p.desc.en)}</p>
      <p>₹${p.price} · ${esc(p.weight)}</p>
    </div>
  </main>
${scripts.map((s) => `  <script src="js/${s}.js"></script>`).join("\n")}
</body>
</html>
`;
  }

  function files(site) {
    const soaps = window.OMFARM_PRODUCTS;            // what is published, not the draft
    const urls = [...PAGES, ...soaps.map((p) => `soap/${p.id}.html`)].map((path) => address(site, path));
    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${esc(u)}</loc></url>`).join("\n")}\n</urlset>\n`;
    const robots = `User-agent: *\nDisallow: /admin/\n\nSitemap: ${site}/sitemap.xml\n`;
    return [
      ...soaps.map((p) => ({ name: `soap/${p.id}.html`, text: soapPage(site, p) })),
      { name: "sitemap.xml", text: sitemap },
      { name: "robots.txt", text: robots }
    ];
  }

  try { $("#seo-url").value = localStorage.getItem(KEY) || ""; } catch (e) { /* ignore */ }

  $("#seo-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const fail = (message) => { $("#seo-error").textContent = message; $("#seo-result").hidden = true; };
    let url;
    try { url = new URL($("#seo-url").value.trim()); } catch (err) { return fail("Type the full address, starting with https://"); }
    if (url.protocol !== "https:" || !url.hostname.includes(".")) return fail("Type the full address, starting with https://");
    if (!$("#publish").disabled) return fail("You have unpublished changes. Publish them (top of this page), reload, then try again.");
    const site = (url.origin + url.pathname).replace(/\/(index(\.html)?)?$/, "");
    $("#seo-error").textContent = "";
    $("#seo-url").value = site;
    try { localStorage.setItem(KEY, site); } catch (err) { /* ignore */ }

    download("om-farm-google.zip", zip(files(site).map((f) => ({ name: f.name, bytes: new TextEncoder().encode(f.text) }))));
    const box = $("#seo-result");
    box.innerHTML = `<p><b>om-farm-google.zip is downloaded.</b></p>
      <ol><li>If your <code>om-farm</code> folder already has a <code>soap</code> folder, delete it.</li>
      <li>Unzip, and copy <code>soap</code>, <code>sitemap.xml</code> and <code>robots.txt</code> into <code>om-farm</code>.</li>
      <li>Upload the website again.</li></ol>
      <p>Links to share on WhatsApp:</p>
      <ul>${window.OMFARM_PRODUCTS.map((p) => { const u = esc(address(site, `soap/${p.id}.html`)); return `<li>${esc(p.name.en)}: <a href="${u}" target="_blank" rel="noopener">${u}</a></li>`; }).join("")}</ul>`;
    box.hidden = false;
  });
})();
