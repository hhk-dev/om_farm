/* Checkout: order summary, form checks, WhatsApp message, UPI details */
(function () {
  const { CFG, t, $, L, esc, find, waLink, pageLink } = window.OM;
  const Cart = window.Cart;
  const FORM_KEY = "omfarm_checkout";
  const REF_KEY = "omfarm_ref";
  const form = $("#checkout-form");
  const IDS = ["name", "mobile", "address", "city", "pin"];

  /* "Buy Now" sends ?buy=ubtan&qty=2, otherwise the whole cart is ordered */
  const params = new URLSearchParams(location.search);
  const buyProduct = find(params.get("buy"));
  const buyQty = Math.min(99, Math.max(1, Math.floor(Number(params.get("qty"))) || 1));
  const items = () => (buyProduct ? [{ product: buyProduct, qty: buyQty }] : Cart.lines());
  const totalOf = (list) => list.reduce((n, l) => n + l.qty * l.product.price, 0);

  let view = "form";          // form -> sent -> thanks
  let tried = false;          // show errors only after the first attempt
  let order = null;           // the order that was just sent

  /* ---------- Checks ---------- */
  const digits = (s) => s.replace(/[૦-૯]/g, (d) => d.charCodeAt(0) - 0x0AE6);   // Gujarati digits -> 0-9
  const value = (id) => $("#" + id).value.trim();
  const mobile = () => digits(value("mobile")).replace(/[\s-]/g, "").replace(/^(\+91|91(?=\d{10}$)|0)/, "");
  const pin = () => digits(value("pin")).replace(/\s/g, "");
  const checks = {
    name: () => value("name").length >= 2 || "errName",
    mobile: () => /^[6-9]\d{9}$/.test(mobile()) || "errMobile",
    address: () => value("address").length >= 10 || "errAddress",
    city: () => value("city").length >= 2 || "errCity",
    pin: () => /^3[6-9]\d{4}$/.test(pin()) || "errPin"       // Gujarat PIN codes start 36-39
  };

  function validate() {
    let firstBad = null;
    IDS.forEach((id) => {
      const result = checks[id]();
      const bad = result !== true;
      const input = $("#" + id);
      input.setAttribute("aria-invalid", String(bad));
      if (bad) input.setAttribute("aria-describedby", id + "-error"); else input.removeAttribute("aria-describedby");
      $("#" + id + "-error").textContent = bad ? t(result) : "";
      if (bad && !firstBad) firstBad = input;
    });
    return firstBad;
  }

  const address = () => value("address").replace(/[\s,]*\n\s*/g, ", ");

  /* ---------- Order number and details ---------- */
  /* The same order pressed twice keeps its number; any change makes a new one,
     so an earlier order is never overwritten in the sheet. */
  function orderNumber(details) {
    try {
      const saved = JSON.parse(sessionStorage.getItem(REF_KEY));
      if (saved && saved.details === details) return saved.ref;
    } catch (e) { /* ignore */ }
    const d = new Date();
    const day = String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0");
    const ref = `OF-${day}-${Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, "0")}`;
    try { sessionStorage.setItem(REF_KEY, JSON.stringify({ details, ref })); } catch (e) { /* ignore */ }
    return ref;
  }

  function buildOrder() {
    const list = items();
    const data = {
      name: value("name"), mobile: mobile(), address: address(), city: value("city"), pin: pin(),
      items: list.map((l) => `${l.product.name.en} (${l.product.weight}) × ${l.qty}`).join("\n"),
      total: totalOf(list), pay: form.elements.pay.value === "bank" ? "Bank transfer" : "UPI"
    };
    return { ref: orderNumber(JSON.stringify(data)), ...data };
  }

  /* ---------- WhatsApp message ---------- */
  function message() {
    const list = items();
    const pay = form.elements.pay.value === "bank" ? t("payBank") : t("payUpi");
    return [
      t("waHello"),
      `${t("waRef")}: ${order.ref}`,
      ...list.map((l) => `• ${L(l.product.name)} (${l.product.weight}) × ${l.qty} × ₹${l.product.price} = ₹${l.qty * l.product.price}`),
      `${t("waTotal")}: ₹${totalOf(list)}`,
      "",
      `${t("fName")}: ${value("name")}`,
      `${t("fMobile")}: ${mobile()}`,
      `${t("fAddress")}: ${address()}`,
      `${t("fCity")}: ${value("city")}`,
      `${t("fState")}: ${value("state")}`,
      `${t("fPin")}: ${pin()}`,
      `${t("payHow")} ${pay}`,
      "",
      t("waDelivery")
    ].join("\n");
  }

  /* ---------- Screen ---------- */
  function render() {
    const list = items();
    const empty = !list.length && view === "form";
    $("#co-empty").hidden = !empty;
    $("#co-full").hidden = view !== "form" || empty;
    $("#sent").hidden = view !== "sent";
    $("#thanks").hidden = view !== "thanks";

    $("#co-items").innerHTML = list.map((l) =>
      `<li><span>${esc(L(l.product.name))} × ${l.qty}</span><strong>₹${l.qty * l.product.price}</strong></li>`).join("");
    $("#co-total").textContent = `₹${totalOf(list)}`;
    if (buyProduct) { $("#co-edit").href = pageLink(buyProduct); $("#co-edit").textContent = t("editQty"); }

    $("#state").value = t("gujarat");
    if (tried) validate();
    if (view === "sent") {
      $("#wa-again").href = waLink(message());
      const bank = form.elements.pay.value === "bank";
      $("#upi-box").hidden = bank;
      $("#bank-box").hidden = !bank;
    }
  }

  function show(next) {
    view = next;
    render();
    window.scrollTo(0, 0);
  }

  /* Keep the form if the page is refreshed (only until the tab is closed) */
  function saveForm() {
    const data = { pay: form.elements.pay.value };
    IDS.forEach((id) => { data[id] = $("#" + id).value; });
    try { sessionStorage.setItem(FORM_KEY, JSON.stringify(data)); } catch (e) { /* ignore */ }
  }
  try {
    const saved = JSON.parse(sessionStorage.getItem(FORM_KEY)) || {};
    IDS.forEach((id) => { if (saved[id]) $("#" + id).value = saved[id]; });
    if (saved.pay === "bank") form.elements.pay.value = "bank";
  } catch (e) { /* ignore */ }

  /* ---------- Events ---------- */
  form.addEventListener("input", () => { saveForm(); if (tried) validate(); });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    tried = true;
    const bad = validate();
    if (bad) { bad.focus(); return; }
    if (!items().length) return render();
    order = buildOrder();
    window.open(waLink(message()), "_blank", "noopener");
    window.OrderSheet.save(order);
    show("sent");
    $("#sent").focus({ preventScroll: true });   // for screen readers, without jumping
  });
  $("#back").addEventListener("click", () => show("form"));
  $("#done").addEventListener("click", () => {
    view = "thanks";                       // set first, so emptying the cart keeps this screen
    window.OrderSheet.save({ ...order, sent: true });
    if (!buyProduct) items().forEach((l) => Cart.remove(l.product.id));
    try { sessionStorage.removeItem(FORM_KEY); sessionStorage.removeItem(REF_KEY); } catch (e) { /* ignore */ }
    show("thanks");
  });
  $("#copy-upi").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(CFG.upi.id); $("#copy-msg").textContent = t("copied"); }
    catch (e) {                             // copying blocked: select the text instead
      const range = document.createRange();
      range.selectNodeContents($("#upi-id"));
      getSelection().removeAllRanges(); getSelection().addRange(range);
      $("#copy-msg").textContent = t("copyManual");
    }
  });

  $("#sheet-note").hidden = !window.OrderSheet.enabled;
  $("#upi-qr").src = CFG.upi.qr;
  $("#upi-id").textContent = CFG.upi.id;
  $("#upi-name").textContent = CFG.upi.name;

  document.addEventListener("omfarm:cart", render);
  window.addEventListener("storage", render);
  document.addEventListener("omfarm:lang", () => { render(); $("#copy-msg").textContent = ""; document.title = `${t("checkoutTitle")} | OM FARM`; });
  window.I18N.apply();
})();
