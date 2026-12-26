/* Language switching (English <-> Gujarati) */
(function () {
  const KEY = "omfarm_lang";
  let current = "en";
  try { if (localStorage.getItem(KEY) === "gu") current = "gu"; } catch (e) { /* storage blocked */ }

  /* Price, weight and soap count inside sentences come from products.js, so they never go stale.
     Text uses {price} {mrp} {weight} {count} {best}. A key ending in "V" is the wording for
     when soaps differ (different prices or weights). */
  const gujaratiDigits = (s) => String(s).replace(/\d/g, (d) => String.fromCharCode(0x0AE6 + Number(d)));
  function facts() {
    const list = window.OMFARM_PRODUCTS || [];
    const same = (field) => list.every((p) => p[field] === list[0][field]);
    const first = list[0] || {};
    const best = list.find((p) => p.bestSeller);
    const gu = current === "gu";
    return {
      price: list.length ? Math.min(...list.map((p) => p.price)) : "",
      mrp: first.mrp || "",
      weight: gu ? gujaratiDigits(first.weight || "").replace(/\s*kg$/, " કિલો").replace(/\s*g$/, " ગ્રામ").replace(/\s*ml$/, " મિલિ") : first.weight,
      count: gu ? gujaratiDigits(list.length) : list.length,
      best: best ? best.name[current] : "",
      uniform: {
        trust3: same("price") && same("weight"), offerTitle: same("price") && same("weight"),
        a_price: same("price") && same("weight"), offerText: same("mrp") && !!first.mrp,
        collectionSub: same("weight"), shopSub: same("weight"), a5: same("weight")
      }
    };
  }

  function t(key) {
    const find = (k) => window.OMFARM_LANG[current][k] || window.OMFARM_LANG.en[k] || k;
    let text = find(key);
    if (!text.includes("{") && !/^(trust3|offerTitle|offerText|a_price|collectionSub|shopSub|a5)$/.test(key)) return text;
    const f = facts();
    if (f.uniform[key] === false) text = find(key + "V");
    return text.replace(/\{(price|mrp|weight|count|best)\}/g, (m, name) => f[name]);
  }

  function apply() {
    document.documentElement.lang = current;
    document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll("[data-i18n-ph]").forEach((el) => {
      el.placeholder = t(el.dataset.i18nPh);
      el.setAttribute("aria-label", t(el.dataset.i18nPh));
    });
    document.querySelectorAll("[data-i18n-label]").forEach((el) => el.setAttribute("aria-label", t(el.dataset.i18nLabel)));
    document.querySelectorAll("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === current)));
    document.dispatchEvent(new CustomEvent("omfarm:lang"));   // lets main.js redraw cards
  }

  function set(lang) {
    current = lang;
    try { localStorage.setItem(KEY, lang); } catch (e) { /* ignore */ }
    apply();
  }

  window.I18N = { t, set, apply, get lang() { return current; } };
})();
