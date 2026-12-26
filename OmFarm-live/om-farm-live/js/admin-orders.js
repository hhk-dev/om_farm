/* ==========================================================================
   Order book. Orders arrive on WhatsApp; paste them here to keep track.
   Saved in this browser only (localStorage "omfarm_orders").
   ========================================================================== */
(function () {
  const { $, esc, val, field, area, openEditor, download } = window.Admin;
  const KEY = "omfarm_orders";
  const STATUS = { new: "New", paid: "Payment received", packed: "Packed", sent: "Sent", delivered: "Delivered", cancelled: "Cancelled" };
  const PAID = ["paid", "packed", "sent", "delivered"];
  const TEXT = ["id", "date", "name", "mobile", "address", "city", "pin", "items", "note"];

  /* Make sure every order has the right kind of value in every field (also for restored backups) */
  function clean(o) {
    const out = {};
    TEXT.forEach((k) => { out[k] = String(o[k] == null ? "" : o[k]).slice(0, 2000); });
    out.total = Math.max(0, Number(o.total) || 0);
    out.delivery = o.delivery === "" || o.delivery == null ? "" : Math.max(0, Number(o.delivery) || 0);
    out.pay = o.pay === "bank" ? "bank" : "upi";
    out.status = Object.prototype.hasOwnProperty.call(STATUS, o.status) ? o.status : "new";
    out.lang = o.lang === "gu" ? "gu" : "en";
    return out;
  }

  let orders = [];
  try { orders = (JSON.parse(localStorage.getItem(KEY)) || []).map(clean); } catch (e) { /* none yet */ }

  function store() {
    try { localStorage.setItem(KEY, JSON.stringify(orders)); }
    catch (e) { alert("The order could not be saved: browser storage is full or blocked. Download a backup now."); }
    draw();
  }

  const newId = () => "o" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const grand = (o) => o.total + (o.delivery || 0);
  const toDigits = (s) => String(s).replace(/[૦-૯]/g, (d) => d.charCodeAt(0) - 0x0AE6);

  /* ---------- Read the message the website writes ---------- */
  function readMessage(text) {
    /* WhatsApp adds "[date, time] name:" when several messages are copied together */
    const lines = text.split(/\r?\n/).map((l) => l.replace(/^\[[^\]]*\]\s[^:]+:\s/, "").trim());
    const L = window.OMFARM_LANG;
    const lang = lines.some((l) => l.startsWith(L.gu.fName + ":")) ? "gu" : "en";
    const after = (label) => {
      const line = lines.find((l) => l.startsWith(label));
      return line ? line.slice(label.length).replace(/^\s*:\s*/, "").trim() : "";
    };
    const t = L[lang];
    const items = lines.filter((l) => l.startsWith("•")).map((l) => l.slice(1).trim());
    let total = Number(toDigits(after(t.waTotal)).replace(/[^\d.]/g, ""));
    if (!total) total = items.reduce((n, l) => n + Number((l.match(/=\s*₹\s*(\d+)/) || [0, 0])[1]), 0);
    return {
      lang, items: items.join("\n"), total, note: after(t.waRef),
      name: after(t.fName), mobile: after(t.fMobile), address: after(t.fAddress), city: after(t.fCity), pin: after(t.fPin),
      pay: after(t.payHow).includes(t.payBank) ? "bank" : "upi"
    };
  }

  /* ---------- Message to the customer (you press Send in WhatsApp) ---------- */
  function customerMessage(o) {
    const cfg = window.OMFARM_CONFIG;
    const known = o.delivery !== "";
    const gu = o.lang === "gu";
    const sum = known ? `₹${o.total} + ${gu ? "ડિલિવરી" : "delivery"} ₹${o.delivery} = ₹${grand(o)}` : `₹${o.total}`;
    const hello = gu ? `નમસ્તે ${o.name},` : `Hello ${o.name},`;
    const ask = o.pay === "bank"
      ? (gu ? "બેંક ટ્રાન્સફરની વિગત અમે હવે મોકલીએ છીએ." : "We will send you the bank transfer details now.")
      : (gu ? `કૃપા કરી ${cfg.upi.id} (${cfg.upi.name}) પર UPI કરો અને સ્ક્રીનશૉટ મોકલો.` : `Please pay by UPI to ${cfg.upi.id} (${cfg.upi.name}) and send us a screenshot.`);
    const body = {
      new: known
        ? (gu ? `ઓમ ફાર્મ ઓર્ડર માટે આભાર. કુલ: ${sum}. ${ask}` : `thank you for your OM FARM order. Total: ${sum}. ${ask}`)
        : (gu ? `ઓમ ફાર્મ ઓર્ડર માટે આભાર. સાબુના ${sum}. ડિલિવરી ચાર્જ અમે જણાવીશું, પછી પેમેન્ટ કરશો.` : `thank you for your OM FARM order. Soaps: ${sum}. We will tell you the delivery charge; please pay after that.`),
      paid: gu ? `તમારું ${known ? `₹${grand(o)} નું ` : ""}પેમેન્ટ મળ્યું. આભાર.` : `we have received your payment${known ? ` of ₹${grand(o)}` : ""}. Thank you.`,
      packed: gu ? "તમારા સાબુ પેક થઈ ગયા છે." : "your soaps are packed.",
      sent: gu ? "તમારો ઓમ ફાર્મ ઓર્ડર મોકલી દીધો છે." : "your OM FARM order has been sent.",
      delivered: gu ? "આશા છે તમને અમારા સાબુ ગમશે. આભાર." : "we hope you enjoy your soaps. Thank you.",
      cancelled: gu ? "તમારો ઓર્ડર રદ થયો છે. પ્રશ્ન હોય તો અમને ફોન કરો." : "your order has been cancelled. Please call us if you have questions."
    };
    return `${hello}\n${body[o.status]}`;
  }
  function waCustomer(o) {
    const digits = toDigits(o.mobile).replace(/\D/g, "").slice(-10);
    return /^[6-9]\d{9}$/.test(digits) ? `https://wa.me/91${digits}?text=${encodeURIComponent(customerMessage(o))}` : "";
  }

  /* ---------- Screen ---------- */
  const options = (selected) => Object.entries(STATUS).map(([k, v]) => `<option value="${k}"${k === selected ? " selected" : ""}>${v}</option>`).join("");

  function draw() {
    const count = (s) => orders.filter((o) => o.status === s).length;
    const received = orders.filter((o) => PAID.includes(o.status)).reduce((n, o) => n + grand(o), 0);
    $("#order-stats").innerHTML = [["New", count("new")], ["To pack", count("paid")], ["To send", count("packed")], ["Paid orders, total", "₹" + received]]
      .map(([label, n]) => `<li><strong>${n}</strong>${label}</li>`).join("");

    const q = $("#order-search").value.trim().toLowerCase();
    const status = $("#order-filter").value;
    const list = orders
      .filter((o) => (!status || o.status === status) && (!q || `${o.name} ${o.mobile}`.toLowerCase().includes(q)))
      .sort((a, b) => b.date.localeCompare(a.date));
    $("#order-list").innerHTML = list.map((o) => {
      const wa = waCustomer(o);
      return `
      <li class="ad-item">
        <div>
          <h3>${esc(o.name)} <span class="tag">₹${grand(o)}${o.delivery === "" ? " + delivery" : ""}</span></h3>
          <p>${esc(o.date)} · ${esc(o.mobile)} · ${o.pay === "bank" ? "Bank" : "UPI"}\n${esc(o.items)}\n${esc([o.address, o.city, o.pin].filter(Boolean).join(", "))}${o.note ? `\nNote: ${esc(o.note)}` : ""}</p>
        </div>
        <div class="ad-actions">
          <select data-status="${esc(o.id)}" aria-label="Status of ${esc(o.name)}'s order">${options(o.status)}</select>
          ${wa ? `<a class="btn" href="${esc(wa)}" target="_blank" rel="noopener">Message</a>` : ""}
          <button type="button" class="btn btn-outline" data-edit-order="${esc(o.id)}">Edit</button>
          <button type="button" class="link-btn" data-remove-order="${esc(o.id)}">Delete</button>
        </div>
      </li>`;
    }).join("") || `<li><p class="placeholder">${orders.length ? "No order matches." : "No orders saved yet."}</p></li>`;
  }

  /* ---------- Add / edit ---------- */
  function editOrder(id) {
    const old = orders.find((o) => o.id === id);
    const o = old || clean({ date: today() });
    let lang = o.lang;
    openEditor(old ? "Edit order" : "Add an order", `
      ${old ? "" : `${area("r-paste", "Paste the WhatsApp order message here", "", 5)}
      <button type="button" class="btn btn-outline" id="r-read">Fill the form from this message</button>`}
      <div class="two">${field("r-name", "Customer name", o.name)}${field("r-mobile", "Mobile", o.mobile, 'inputmode="tel"')}</div>
      ${area("r-address", "Address", o.address, 2)}
      <div class="two">${field("r-city", "City", o.city)}${field("r-pin", "PIN code", o.pin, 'inputmode="numeric"')}</div>
      ${area("r-items", "Soaps ordered (one per line)", o.items, 3)}
      <div class="two">${field("r-total", "Soaps total (₹)", o.total || "", 'type="number" min="0"')}${field("r-delivery", "Delivery charge (₹)", o.delivery, 'type="number" min="0"')}</div>
      <div class="two">
        <div class="form-row"><label for="r-pay">Payment</label><select id="r-pay"><option value="upi">UPI</option><option value="bank"${o.pay === "bank" ? " selected" : ""}>Bank transfer</option></select></div>
        <div class="form-row"><label for="r-status">Status</label><select id="r-status">${options(o.status)}</select></div>
      </div>
      <div class="two">${field("r-date", "Order date", o.date, 'type="date"')}${field("r-note", "Note", o.note)}</div>`,
    () => {
      if (!val("r-name")) return "Write the customer's name.";
      if (!val("r-items")) return "Write which soaps were ordered.";
      const next = clean({
        id: old ? old.id : newId(), date: val("r-date") || today(), name: val("r-name"), mobile: val("r-mobile"), address: val("r-address"),
        city: val("r-city"), pin: val("r-pin"), items: val("r-items"), total: val("r-total"), delivery: val("r-delivery"),
        pay: val("r-pay"), status: val("r-status"), note: val("r-note"), lang
      });
      if (old) orders[orders.indexOf(old)] = next; else orders.push(next);
      store();
    });

    if (!old) $("#r-read").addEventListener("click", () => {
      const got = readMessage($("#r-paste").value);
      if (!got.name && !got.items) { $("#form-error").textContent = "This does not look like a website order. You can type it in below."; return; }
      lang = got.lang;
      ["name", "mobile", "address", "city", "pin", "items", "total", "pay", "note"].forEach((k) => { $("#r-" + k).value = got[k] || ""; });
      $("#form-error").textContent = "";
    });
  }

  /* ---------- Export and restore ---------- */
  function csv() {
    const columns = ["date", "name", "mobile", "address", "city", "pin", "items", "total", "delivery", "pay", "status", "note"];
    /* a leading =, +, - or @ would be run as a formula by Excel, so put ' in front */
    const cell = (v) => { let s = String(v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
    const rows = [columns, ...orders.map((o) => columns.map((c) => (c === "status" ? STATUS[o.status] : o[c])))];
    return "\uFEFF" + rows.map((r) => r.map(cell).join(",")).join("\r\n");      // the first character keeps Gujarati readable in Excel
  }

  $("#order-filter").innerHTML = `<option value="">All orders</option>${options("")}`;
  $("#order-search").addEventListener("input", draw);
  $("#order-filter").addEventListener("change", draw);
  $("#add-order").addEventListener("click", () => editOrder());
  $("#order-list").addEventListener("change", (e) => {
    const o = orders.find((x) => x.id === e.target.dataset.status);
    if (o) { o.status = e.target.value; store(); }
  });
  $("#order-list").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.editOrder) editOrder(b.dataset.editOrder);
    else if (b.dataset.removeOrder && confirm("Delete this order for good?")) { orders = orders.filter((o) => o.id !== b.dataset.removeOrder); store(); }
  });
  $("#orders-csv").addEventListener("click", () => download(`om-farm-orders-${today()}.csv`, new Blob([csv()], { type: "text/csv;charset=utf-8" })));
  $("#orders-backup").addEventListener("click", () => download(`om-farm-orders-backup-${today()}.json`, new Blob([JSON.stringify(orders, null, 2)], { type: "application/json" })));
  $("#orders-restore").addEventListener("change", async (e) => {
    const chosen = e.target.files[0];
    if (!chosen) return;
    try {
      const list = JSON.parse(await chosen.text());
      if (!Array.isArray(list)) throw new Error("not a list");
      let added = 0, updated = 0;
      list.filter((x) => x && x.id && x.name).map(clean).forEach((o) => {
        const i = orders.findIndex((x) => x.id === o.id);
        if (i < 0) { orders.push(o); added++; } else { orders[i] = o; updated++; }
      });
      store();
      alert(`Restored: ${added} added, ${updated} replaced.`);
    } catch (err) { alert("This file is not an OM FARM orders backup."); }
    e.target.value = "";
  });
  window.addEventListener("storage", (e) => {             // the dashboard is open in two tabs
    if (e.key === KEY) { try { orders = (JSON.parse(e.newValue) || []).map(clean); draw(); } catch (err) { /* ignore */ } }
  });

  draw();
})();
