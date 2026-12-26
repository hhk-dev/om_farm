/* ==========================================================================
   Turns your draft into files for the website:
   - only text or price changes: a new products.js
   - new photos too: one .zip holding products.js and the photos
   ========================================================================== */
(function () {
  const { $, state } = window.Admin;
  const json = (x) => JSON.stringify(x, null, 2).replace(/\[\s+("[^\[\]]*?")\s+\]/g, (m, inner) => `[${inner.replace(/,\s+/g, ", ")}]`);

  /* ---------- The new products.js ---------- */
  function productsFile(data) {
    const cfg = window.OMFARM_CONFIG;      // settings are copied from the current file
    const ingredients = Object.entries(data.ingredients).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(",\n");
    return `/* ==========================================================================
   OM FARM - website data. Made by the dashboard (admin/dashboard.html).
   You can still edit it by hand. Keep the commas and quotes as they are.
   ========================================================================== */

/* Settings.
   whatsapp: country code + number, digits only
   instagram, facebook, email: links, or "" to leave out
   mapEmbed: Google Maps > Share > Embed a map > only the src="..." link (your area, not your home)
   upi: shown to customers. If you change the id, replace the QR picture too
   showPlaceholders: set to false before the site goes live */
window.OMFARM_CONFIG = ${json(cfg)};

/* Ingredient names in both languages */
window.OMFARM_INGREDIENTS = {
${ingredients}
};

/* Offers shown on the homepage */
window.OMFARM_OFFERS = ${json(data.offers)};

/* Soaps. Optional: bestSeller, isNew, usage {en, gu}, gallery ["images/..."] */
window.OMFARM_PRODUCTS = ${json(data.products)};
`;
  }

  /* ---------- A minimal .zip writer (no compression; photos are already small) ---------- */
  const crcTable = Array.from({ length: 256 }, (_, n) => {
    for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1;
    return n >>> 0;
  });
  function crc32(bytes) {
    let c = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) c = crcTable[(c ^ bytes[i]) & 255] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }
  function zip(entries) {                       // entries: [{ name, bytes }]
    const parts = [], directory = [];
    const now = new Date();
    const time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
    const date = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
    let offset = 0;
    const header = (values) => {                // values: [size in bytes, number]
      const view = new DataView(new ArrayBuffer(values.reduce((n, v) => n + v[0], 0)));
      let at = 0;
      values.forEach(([size, x]) => { if (size === 2) view.setUint16(at, x, true); else view.setUint32(at, x, true); at += size; });
      return new Uint8Array(view.buffer);
    };
    entries.forEach(({ name, bytes }) => {
      const n = new TextEncoder().encode(name), crc = crc32(bytes), size = bytes.length;
      const local = header([[4, 0x04034b50], [2, 20], [2, 0x0800], [2, 0], [2, time], [2, date], [4, crc], [4, size], [4, size], [2, n.length], [2, 0]]);
      parts.push(local, n, bytes);
      directory.push(header([[4, 0x02014b50], [2, 20], [2, 20], [2, 0x0800], [2, 0], [2, time], [2, date], [4, crc], [4, size], [4, size],
        [2, n.length], [2, 0], [2, 0], [2, 0], [2, 0], [4, 0], [4, offset]]), n);
      offset += local.length + n.length + size;
    });
    const dirSize = directory.reduce((s, p) => s + p.length, 0);
    const end = header([[4, 0x06054b50], [2, 0], [2, 0], [2, entries.length], [2, entries.length], [4, dirSize], [4, offset], [2, 0]]);
    return new Blob([...parts, ...directory, end], { type: "application/zip" });
  }

  function download(name, blob) {
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: name });
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  }
  window.Admin.download = download;
  window.Admin.zip = zip;

  $("#publish").addEventListener("click", () => {
    const { data, uploads } = state();
    const text = productsFile(data);
    const photos = Object.entries(uploads).map(([name, url]) => ({ name, bytes: Uint8Array.from(atob(url.split(",")[1]), (c) => c.charCodeAt(0)) }));
    const help = $("#publish-help");
    if (photos.length) {
      download("om-farm-update.zip", zip([{ name: "js/data/products.js", bytes: new TextEncoder().encode(text) }, ...photos]));
      help.innerHTML = `<p><b>om-farm-update.zip is downloaded. To publish:</b></p>
        <ol><li>Unzip it. You get two folders: <code>js</code> and <code>images</code>.</li>
        <li>Copy both into your <code>om-farm</code> website folder and choose “Replace” if asked.</li>
        <li>Upload the changed files to your hosting.</li><li>Reload this page to check.</li></ol>`;
    } else {
      download("products.js", new Blob([text], { type: "text/javascript" }));
      help.innerHTML = `<p><b>products.js is downloaded. To publish:</b></p>
        <ol><li>Copy it into <code>om-farm/js/data/</code>, replacing the old file. If it was saved as “products (1).js”, rename it to <code>products.js</code>.</li>
        <li>Upload it to your hosting.</li><li>Reload this page to check.</li></ol>`;
    }
    help.hidden = false;
  });
})();
