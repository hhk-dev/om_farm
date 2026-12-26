/* ==========================================================================
   OM FARM dashboard: shared tools, products and offers.
   Changes are kept in this browser as a "draft". The website itself only
   changes when you download the update (admin-publish.js) and upload it.
   ========================================================================== */
(function () {
  const DRAFT_KEY = "omfarm_admin_draft";
  const $ = (s, root) => (root || document).querySelector(s);
  const $$ = (s, root) => [...(root || document).querySelectorAll(s)];
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const copy = (x) => JSON.parse(JSON.stringify(x));
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const SKINS = { dry: "Dry skin", dull: "Dull or tanned skin", gentle: "Gentle everyday care", oily: "Oily skin" };

  /* What the website file contains right now */
  const file = copy({
    ingredients: window.OMFARM_INGREDIENTS,
    products: window.OMFARM_PRODUCTS,
    offers: window.OMFARM_OFFERS || []
  });
  let data = copy(file);       // what you are editing
  let uploads = {};            // new photos: { "images/products/name.webp": picture data }
  let base = copy(file);       // the file as it was when editing started

  /* ---------- Saving the draft ---------- */
  function save() {
    Object.keys(uploads).forEach((path) => { if (!data.products.some((p) => p.image === path)) delete uploads[path]; });
    try {
      if (same(data, file) && !Object.keys(uploads).length) localStorage.removeItem(DRAFT_KEY);
      else localStorage.setItem(DRAFT_KEY, JSON.stringify({ base, data, uploads }));
      return true;
    } catch (e) {
      alert("Not saved: the browser storage is full or blocked. Download the website update now so you do not lose this change.");
      return false;
    }
  }

  function notice(html) {
    const box = $("#notice");
    box.innerHTML = html;
    box.hidden = !html;
  }

  const imageLoads = (src) => new Promise((done) => {
    const img = new Image();
    img.onload = () => done(true);
    img.onerror = () => done(false);
    img.src = src;
  });

  /* Bring back unpublished changes, and notice when they have been published */
  async function loadDraft() {
    let draft = null;
    try { draft = JSON.parse(localStorage.getItem(DRAFT_KEY)); } catch (e) { /* start fresh */ }
    if (!draft || !draft.data) return;
    data = draft.data; uploads = draft.uploads || {}; base = draft.base || copy(file);

    if (same(data, file)) {                       // products.js has been replaced
      const paths = Object.keys(uploads);
      const found = await Promise.all(paths.map(imageLoads));
      const missing = paths.filter((p, i) => !found[i]);
      if (missing.length) notice(`<p><b>products.js is updated, but these photos are missing from the website folder:</b><br>${missing.map(esc).join("<br>")}</p><p>Download the update again and copy the <code>images</code> folder too.</p>`);
      else { uploads = {}; base = copy(file); save(); notice("<p>Your last update is now in the website folder.</p>"); }
    } else if (!same(base, file)) {               // the file was changed some other way
      notice(`<p><b>products.js has changed since you started editing here.</b> Which do you want?</p>
        <button type="button" class="btn" id="keep-draft">Keep my unpublished changes</button>
        <button type="button" class="btn btn-outline" id="use-file">Use the website file</button>`);
      $("#keep-draft").onclick = () => { base = copy(file); save(); notice(""); };
      $("#use-file").onclick = () => { data = copy(file); uploads = {}; base = copy(file); save(); notice(""); drawAll(); };
    }
  }

  /* ---------- Lists ---------- */
  const pictureOf = (p) => uploads[p.image] || p.image || "images/logo/om-logo.png";

  function drawProducts() {
    $("#product-list").innerHTML = data.products.map((p) => `
      <li class="ad-item has-photo">
        <img src="${esc(pictureOf(p))}" alt="">
        <div>
          <h3>${esc(p.name.en)}${p.bestSeller ? '<span class="tag">Best seller</span>' : ""}${p.isNew ? '<span class="tag">New</span>' : ""}</h3>
          <p>${esc(p.name.gu)} · ₹${p.price}${p.mrp ? ` (MRP ₹${p.mrp})` : ""} · ${esc(p.weight)}${p.ingredients.length ? "" : " · no ingredients yet"}</p>
        </div>
        <div class="ad-actions">
          <button type="button" class="btn btn-outline" data-edit="${esc(p.id)}">Edit</button>
          <button type="button" class="link-btn" data-remove="${esc(p.id)}">Delete</button>
        </div>
      </li>`).join("");
  }

  function drawOffers() {
    $("#offer-list").innerHTML = data.offers.map((o) => `
      <li class="ad-item">
        <div>
          <h3>${esc(o.title.en)}<span class="tag">${o.active ? "On" : "Off"}</span></h3>
          <p>${esc(o.text.en)}${o.until ? `\nShows until ${esc(o.until)}` : ""}</p>
        </div>
        <div class="ad-actions">
          <button type="button" class="btn btn-outline" data-edit-offer="${esc(o.id)}">Edit</button>
          <button type="button" class="link-btn" data-remove-offer="${esc(o.id)}">Delete</button>
        </div>
      </li>`).join("") || "<li><p class='placeholder'>No offers yet.</p></li>";
  }

  function drawStatus() {
    const changed = !same(data, file);
    $("#publish-status").textContent = changed ? "You have changes that customers cannot see yet." : "No unpublished changes.";
    $("#publish").disabled = !changed;
    $("#discard").hidden = !changed;
  }

  function drawAll() { drawProducts(); drawOffers(); drawStatus(); }
  function commit() { const ok = save(); drawAll(); return ok; }

  /* ---------- Editor window (also used for orders) ---------- */
  const dialog = $("#editor");
  const form = $("#editor-form");
  let onSave = null;

  function openEditor(title, html, saveFn) {
    form.innerHTML = `<h2>${esc(title)}</h2>${html}
      <p class="error" id="form-error" role="alert"></p>
      <div class="editor-buttons">
        <button type="button" class="btn btn-outline" data-close>Cancel</button>
        <button type="submit" class="btn">Save</button>
      </div>`;
    onSave = saveFn;
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  /* onSave returns an error message to keep the window open, or nothing when done */
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const problem = onSave();
    if (problem) { $("#form-error").textContent = problem; $("#form-error").scrollIntoView({ block: "nearest" }); }
    else dialog.close();
  });
  form.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) dialog.close(); });

  const field = (id, label, value, extra = "") =>
    `<div class="form-row"><label for="${id}">${label}</label><input id="${id}" value="${esc(value)}" ${extra}></div>`;
  const area = (id, label, value, rows = 3) =>
    `<div class="form-row"><label for="${id}">${label}</label><textarea id="${id}" rows="${rows}">${esc(value)}</textarea></div>`;
  const val = (id) => $("#" + id).value.trim();

  /* Words that usually need proof or a different kind of licence */
  const RISKY = ["cure", "treat", "heal", "acne", "pimple", "infection", "itch", "bacteria", "dark spot", "fairness", "whitening", "medic", "100%", "chemical free", "chemical-free",
    "ખીલ", "ડાઘ", "ચેપ", "ખંજવાળ", "ગોરા", "કેમિકલ", "દવા", "ઈલાજ"];
  const riskyWords = (text) => RISKY.filter((w) => text.toLowerCase().includes(w));

  /* ---------- Product photo: crop to 4:5 and shrink, so pages stay fast ---------- */
  function readPhoto(chosen, whole) {
    return new Promise((done, fail) => {
      const img = new Image();
      const url = URL.createObjectURL(chosen);
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = 600; canvas.height = 750;
        const g = canvas.getContext("2d");
        g.fillStyle = "#FFF9EF";
        g.fillRect(0, 0, 600, 750);
        const scale = (whole ? Math.min : Math.max)(600 / img.width, 750 / img.height);
        const w = img.width * scale, h = img.height * scale;
        g.drawImage(img, (600 - w) / 2, (750 - h) / 2, w, h);
        URL.revokeObjectURL(url);
        let out = canvas.toDataURL("image/webp", 0.82);
        let ext = "webp";
        if (!out.startsWith("data:image/webp")) { out = canvas.toDataURL("image/jpeg", 0.85); ext = "jpg"; }  // e.g. Safari
        done({ out, ext, small: img.width < 500 });
      };
      img.onerror = () => { URL.revokeObjectURL(url); fail(new Error("not a picture")); };
      img.src = url;
    });
  }

  const slug = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  /* ---------- Add / edit a soap ---------- */
  function editProduct(id) {
    const old = data.products.find((p) => p.id === id);
    const p = old || { name: { en: "", gu: "" }, desc: { en: "", gu: "" }, price: "", mrp: "", weight: "100 g", skin: "gentle", image: "", ingredients: [] };
    const usage = p.usage || { en: "", gu: "" };
    const added = {};                 // ingredients created in this window
    let chosen = null;                // new photo, not saved yet

    const tick = (key, ing, on) => `<label><input type="checkbox" name="ing" value="${esc(key)}"${on ? " checked" : ""}> ${esc(ing.en)}</label>`;
    openEditor(old ? "Edit soap" : "Add a soap", `
      <div class="two">${field("p-name-en", "Name (English)", p.name.en, 'maxlength="60"')}${field("p-name-gu", "Name (ગુજરાતી)", p.name.gu, 'maxlength="60" lang="gu"')}</div>
      <div class="two">${area("p-desc-en", "Description (English)", p.desc.en)}${area("p-desc-gu", "Description (ગુજરાતી)", p.desc.gu)}</div>
      <p class="warn" id="claim-warn"></p>
      <div class="two">${field("p-price", "Price (₹)", p.price, 'type="number" min="1" step="1" inputmode="numeric"')}${field("p-mrp", "MRP (₹), leave empty to hide", p.mrp || "", 'type="number" min="1" step="1" inputmode="numeric"')}</div>
      <div class="two">${field("p-weight", "Weight", p.weight, 'placeholder="100 g"')}
        <div class="form-row"><label for="p-skin">Best for</label><select id="p-skin">${Object.entries(SKINS).map(([k, v]) => `<option value="${k}"${p.skin === k ? " selected" : ""}>${v}</option>`).join("")}</select></div></div>
      <div class="form-row checks">
        <label><input type="checkbox" id="p-best"${p.bestSeller ? " checked" : ""}> Best seller</label>
        <label><input type="checkbox" id="p-new"${p.isNew ? " checked" : ""}> New arrival</label>
      </div>
      <div class="form-row"><label for="p-photo">Photo</label>
        <div class="photo-row">
          <img id="p-preview" src="${esc(pictureOf(p))}" alt="Current photo">
          <div>
            <input type="file" id="p-photo" accept="image/*">
            <div class="checks"><label><input type="checkbox" id="p-whole"> Show the whole photo (no cropping)</label></div>
          </div>
        </div>
      </div>
      <div class="form-row"><label>Ingredients (tick only what is really in the soap)</label>
        <div class="checks ing-checks" id="ing-checks">${Object.entries(data.ingredients).map(([k, ing]) => tick(k, ing, p.ingredients.includes(k))).join("")}</div>
      </div>
      <div class="two">${field("i-en", "New ingredient (English)", "")}${field("i-gu", "New ingredient (ગુજરાતી)", "", 'lang="gu"')}</div>
      <button type="button" class="btn btn-outline" id="i-add">Add ingredient</button>
      <div class="two">${area("p-use-en", "How to use (English, optional)", usage.en, 2)}${area("p-use-gu", "How to use (ગુજરાતી, optional)", usage.gu, 2)}</div>`,
    () => {
      const name = { en: val("p-name-en"), gu: val("p-name-gu") };
      const desc = { en: val("p-desc-en"), gu: val("p-desc-gu") };
      const price = Number(val("p-price"));
      const mrp = val("p-mrp") ? Number(val("p-mrp")) : null;
      const weight = val("p-weight");
      if (!name.en || !name.gu) return "Write the name in both languages.";
      if (!desc.en || !desc.gu) return "Write the description in both languages.";
      if (!Number.isInteger(price) || price < 1) return "Price must be a whole number of rupees.";
      if (mrp !== null && (!Number.isInteger(mrp) || mrp < price)) return "MRP must be a whole number, not less than the price.";
      if (!/^\d+(\.\d+)?\s?(g|kg|ml)$/.test(weight)) return "Write the weight like 100 g.";

      let newId = id;
      if (!old) {
        const start = slug(name.en) || "soap";
        newId = start;
        for (let n = 2; data.products.some((x) => x.id === newId); n++) newId = `${start}-${n}`;
      }
      const next = old ? copy(old) : { id: newId };
      Object.assign(next, {
        skin: val("p-skin"), price, mrp, weight, name, desc,
        ingredients: $$('input[name="ing"]:checked').map((c) => c.value),
        image: old ? old.image : ""
      });
      /* keep the order the ingredients already had */
      next.ingredients.sort((a, b) => ((p.ingredients.indexOf(a) + 1) || 999) - ((p.ingredients.indexOf(b) + 1) || 999));
      if ($("#p-best").checked) next.bestSeller = true; else delete next.bestSeller;
      if ($("#p-new").checked) next.isNew = true; else delete next.isNew;
      if (val("p-use-en") || val("p-use-gu")) next.usage = { en: val("p-use-en") || val("p-use-gu"), gu: val("p-use-gu") || val("p-use-en") };
      else delete next.usage;
      if (chosen) {                    // a new file name each time, so browsers do not show the old picture
        next.image = `images/products/${newId}-${Date.now().toString(36)}.${chosen.ext}`;
        uploads[next.image] = chosen.out;
      }
      Object.assign(data.ingredients, added);
      if (old) data.products[data.products.indexOf(old)] = next; else data.products.push(next);
      commit();
    });

    const checkClaims = () => {
      const found = riskyWords(["p-desc-en", "p-desc-gu", "p-name-en", "p-name-gu", "p-use-en", "p-use-gu"].map(val).join(" "));
      $("#claim-warn").textContent = found.length ? `Check these words before publishing: ${found.join(", ")}. Health or “pure” claims need proof. You can still save.` : "";
    };
    $$("textarea, #p-name-en, #p-name-gu").forEach((el) => el.addEventListener("input", checkClaims));
    checkClaims();

    async function loadPhoto() {
      const picked = $("#p-photo").files[0];
      if (!picked) return;
      try {
        chosen = await readPhoto(picked, $("#p-whole").checked);
        $("#p-preview").src = chosen.out;
        $("#form-error").textContent = chosen.small ? "This photo is small and may look blurred." : "";
      } catch (e) {
        chosen = null;
        $("#form-error").textContent = "This file could not be opened as a picture. Use JPG, PNG or WebP.";
      }
    }
    $("#p-photo").addEventListener("change", loadPhoto);
    $("#p-whole").addEventListener("change", loadPhoto);

    $("#i-add").addEventListener("click", () => {
      const en = val("i-en"), gu = val("i-gu");
      if (!en || !gu) { $("#form-error").textContent = "Write the new ingredient in both languages."; return; }
      const all = Object.assign({}, data.ingredients, added);
      let key = Object.keys(all).find((k) => all[k].en.toLowerCase() === en.toLowerCase());
      if (key) $(`input[name="ing"][value="${key}"]`).checked = true;
      else {
        key = slug(en) || "ingredient";
        for (let n = 2; all[key]; n++) key = `${slug(en) || "ingredient"}-${n}`;
        added[key] = { en, gu };
        $("#ing-checks").insertAdjacentHTML("beforeend", tick(key, added[key], true));
      }
      $("#i-en").value = ""; $("#i-gu").value = ""; $("#form-error").textContent = "";
    });
  }

  /* ---------- Add / edit an offer ---------- */
  function editOffer(id) {
    const old = data.offers.find((o) => o.id === id);
    const o = old || { title: { en: "", gu: "" }, text: { en: "", gu: "" }, active: true, until: "" };
    openEditor(old ? "Edit offer" : "Add an offer", `
      <div class="two">${field("o-title-en", "Title (English)", o.title.en, 'maxlength="80"')}${field("o-title-gu", "Title (ગુજરાતી)", o.title.gu, 'maxlength="80" lang="gu"')}</div>
      <div class="two">${area("o-text-en", "Details and conditions (English)", o.text.en)}${area("o-text-gu", "Details and conditions (ગુજરાતી)", o.text.gu)}</div>
      ${field("o-until", "Last day to show (optional)", o.until || "", 'type="date"')}
      <div class="form-row checks"><label><input type="checkbox" id="o-active"${o.active ? " checked" : ""}> Show on the website</label></div>`,
    () => {
      const title = { en: val("o-title-en"), gu: val("o-title-gu") };
      const text = { en: val("o-text-en"), gu: val("o-text-gu") };
      if (!title.en || !title.gu || !text.en || !text.gu) return "Fill in the title and details in both languages.";
      const next = { id: old ? old.id : "offer-" + Date.now().toString(36), title, text, active: $("#o-active").checked, until: val("o-until") };
      if (old) data.offers[data.offers.indexOf(old)] = next; else data.offers.push(next);
      commit();
    });
  }

  /* ---------- Buttons ---------- */
  document.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const d = b.dataset;
    if (d.tab) {
      $$("[data-tab]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      $$("[data-panel]").forEach((x) => { x.hidden = x.dataset.panel !== d.tab; });
    } else if (b.id === "add-product") editProduct();
    else if (d.edit) editProduct(d.edit);
    else if (d.remove) {
      if (data.products.length === 1) return alert("Keep at least one soap.");
      const p = data.products.find((x) => x.id === d.remove);
      if (confirm(`Delete “${p.name.en}”? It leaves the website after you publish.`)) { data.products = data.products.filter((x) => x !== p); commit(); }
    } else if (b.id === "add-offer") editOffer();
    else if (d.editOffer) editOffer(d.editOffer);
    else if (d.removeOffer) {
      if (confirm("Delete this offer?")) { data.offers = data.offers.filter((x) => x.id !== d.removeOffer); commit(); }
    } else if (b.id === "discard") {
      if (confirm("Throw away all unpublished product and offer changes? Orders are not affected.")) {
        data = copy(file); uploads = {}; base = copy(file); commit(); notice("");
        $("#publish-help").hidden = true;
      }
    }
  });

  /* Tools the other dashboard scripts reuse */
  window.Admin = { $, $$, esc, val, field, area, openEditor, products: () => data.products,
    state: () => ({ data, uploads }) };

  loadDraft().then(drawAll);
})();
