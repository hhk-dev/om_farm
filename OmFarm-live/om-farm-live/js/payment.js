/* ==========================================================================
   ONLINE PAYMENT: NOT ACTIVE. This file is only the place to connect it later.

   A card/netbanking gateway (for example Razorpay) needs a small SERVER,
   because its secret key must never be inside website files:
     1. The browser sends product ids and quantities to your server.
     2. The server works out the amount itself and creates a payment order.
     3. The browser opens the gateway's payment window for that order.
     4. The server verifies the payment before the order is marked paid.
   After that works: set enabled to true and remove "disabled" from the
   online-payment radio button in checkout.html.
   ========================================================================== */
window.OnlinePayment = {
  enabled: false,
  async pay(/* items, customer */) {
    throw new Error("Online payment is not connected yet.");
  }
};
