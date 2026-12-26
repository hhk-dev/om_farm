/* ==========================================================================
   Saves each website order to your Google Sheet.
   Paste your web app link between the quotes (see google-sheet/SETUP.md).
   Leave it empty to switch this off.
   ========================================================================== */
window.OrderSheet = (function () {
  const SHEET_URL = "https://script.google.com/macros/s/AKfycbxGKHm_EmobaU60vuoCjQ05veY9GEL-ttfYkSdmjJb7Q4STnJmJzZOEd_EDCJAUZFjtxg/exec";

  const enabled = SHEET_URL.startsWith("https://script.google.com/");

  /* Sends quietly in the background. The WhatsApp order works even if this fails. */
  function save(order) {
    if (!enabled) return;
    try {
      fetch(SHEET_URL, {
        method: "POST", mode: "no-cors", keepalive: true,
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(order)
      }).catch(() => { /* offline: the WhatsApp message is still the order */ });
    } catch (e) { /* very old browser */ }
  }

  return { enabled, save };
})();
