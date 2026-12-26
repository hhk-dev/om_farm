/* Header, footer, WhatsApp button and message bar shared by every page. Edit them here once. */
(function () {
  const HEADER = `
  <header class="header" id="top">
    <div class="wrap header-row">
      <a class="brand" href="index.html">
        <img src="images/logo/om-logo.png" alt="OM FARM logo" width="48" height="48">
        <span><strong>OM FARM</strong><small data-i18n="tagline">Nature's Touch, Pure Care.</small></span>
      </a>
      <nav id="nav" class="nav">
        <a href="index.html" data-i18n="navHome">Home</a>
        <a href="shop.html" data-i18n="navShop">Shop</a>
        <a href="about.html" data-i18n="navAbout">About Us</a>
        <a href="ingredients.html" data-i18n="navIngredients">Ingredients</a>
        <a href="contact.html" data-i18n="navContact">Contact</a>
      </nav>
      <div class="tools">
        <div class="lang" role="group" aria-label="Language">
          <button type="button" data-lang="en">EN</button><button type="button" data-lang="gu">ગુજ</button>
        </div>
        <a href="cart.html" id="cart-btn" class="icon-btn" aria-label="Your cart" data-i18n-label="cartTitle">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8h12l-1 12H7L6 8zm3 0V6a3 3 0 0 1 6 0v2"/></svg>
          <span id="cart-count">0</span>
        </a>
        <button type="button" id="menu-btn" class="icon-btn" aria-label="Menu" data-i18n-label="menu" aria-expanded="false" aria-controls="nav">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
        </button>
      </div>
    </div>
  </header>`;

  const FOOTER = `
  <footer class="footer" id="contact">
    <div class="wrap footer-grid">
      <div>
        <strong class="footer-name">OM FARM</strong>
        <p>ઓમ ફાર્મ – શુદ્ધ અને પ્રાકૃતિક<br>Nature's Touch, Pure Care.</p>
      </div>
      <div>
        <h2 data-i18n="contactTitle">Contact</h2>
        <p><a data-wa href="https://wa.me/919974173126" target="_blank" rel="noopener">WhatsApp: +91 99741 73126</a><br>
           <a href="tel:+919974173126">+91 99741 73126</a></p>
        <p data-i18n="city">Ahmedabad, Gujarat, India</p>
        <p><a id="instagram" target="_blank" rel="noopener" hidden>Instagram</a>
           <span id="instagram-ph" data-placeholder data-i18n="instagramPh">Instagram link: to be added</span></p>
      </div>
    </div>
    <nav class="wrap footer-links" aria-label="More pages">
      <a href="faq.html" data-i18n="faqTitle">Common questions</a>
      <a href="policies/shipping.html" data-i18n="pShipping">Shipping</a>
      <a href="policies/returns.html" data-i18n="pReturns">Damaged or wrong orders</a>
      <a href="policies/privacy.html" data-i18n="pPrivacy">Privacy</a>
      <a href="policies/terms.html" data-i18n="pTerms">Terms</a>
    </nav>
    <p class="wrap copy">© <span id="year"></span> OM FARM. <span data-i18n="rights">All rights reserved.</span></p>
  </footer>

  <a class="wa-float" data-wa href="https://wa.me/919974173126" target="_blank" rel="noopener" aria-label="Chat on WhatsApp" data-i18n-label="whatsappLabel">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z"/><path d="M8.8 8.2c.5-.6 1.200-.4 1.4.2l.6 1.500-.7.900c.8 1.600 1.900 2.600 3.400 3.300l.8-.9 1.600.8c.3.8-.5 1.900-1.600 1.900-2.900-.1-6.400-3.500-6.300-6.200z"/></svg>
  </a>

  <div id="toast" role="status"></div>`;

  document.getElementById("main").insertAdjacentHTML("beforebegin", HEADER);
  document.getElementById("main").insertAdjacentHTML("afterend", FOOTER);
})();
