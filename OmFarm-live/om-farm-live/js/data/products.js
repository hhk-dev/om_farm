/* ==========================================================================
   OM FARM - website data. Made by the dashboard (admin/dashboard.html).
   You can still edit it by hand. Keep the commas and quotes as they are.
   ========================================================================== */

/* Settings.
   whatsapp: country code + number, digits only
   instagram, facebook, email: links, or "" to leave out
   mapEmbed: Google Maps > Share > Embed a map > only the src="..." link (your area, not your home)
   upi: shown to customers. If you change the id, replace the QR picture too
   showPlaceholders: set to false before the site goes live */
window.OMFARM_CONFIG = {
  "whatsapp": "919974173126",
  "instagram": "",
  "facebook": "",
  "email": "",
  "mapEmbed": "",
  "upi": {
    "id": "daxaben.k@ptyes",
    "name": "Daxaben Prakashbhai Kanzariya",
    "qr": "images/payment/upi-qr.png"
  },
  "showPlaceholders": false
};

/* Ingredient names in both languages */
window.OMFARM_INGREDIENTS = {
  "almondOil": {"en":"Almond oil","gu":"બદામ તેલ"},
  "almond": {"en":"Crushed almond","gu":"પીસેલી બદામ"},
  "coconutOil": {"en":"Coconut oil","gu":"કોપરેલ"},
  "oliveOil": {"en":"Olive oil","gu":"ઓલિવ તેલ"},
  "castorOil": {"en":"Castor oil","gu":"દિવેલ"},
  "glycerin": {"en":"Glycerin","gu":"ગ્લિસરીન"},
  "vitaminE": {"en":"Vitamin E","gu":"વિટામિન E"},
  "riceMilk": {"en":"Rice milk / rice water","gu":"ચોખાનું દૂધ / પાણી"},
  "ricePowder": {"en":"Rice powder","gu":"ચોખાનો પાવડર"},
  "naturalEO": {"en":"Natural essential oil","gu":"નેચરલ એસેન્શિયલ ઓઇલ"},
  "keshuda": {"en":"Keshuda flower extract and petals","gu":"કેસુડાનો અર્ક અને પાંખડી"},
  "naturalFrag": {"en":"Natural fragrance","gu":"નેચરલ સુગંધ"},
  "sandalPowder": {"en":"Sandalwood powder","gu":"ચંદન પાવડર"},
  "sandalOil": {"en":"Sandalwood essential oil","gu":"ચંદન તેલ"},
  "mogra": {"en":"Mogra flower extract and petals","gu":"મોગરાનો અર્ક અને પાંખડી"},
  "jasmineOil": {"en":"Jasmine fragrance oil","gu":"જાસ્મિન ફ્રેગ્રન્સ ઓઇલ"},
  "saffron": {"en":"Saffron","gu":"કેસર"},
  "honey": {"en":"Honey","gu":"મધ"},
  "hibiscus": {"en":"Hibiscus flower extract","gu":"જાસૂદનો અર્ક"},
  "shimmer": {"en":"Mica-free golden shimmer","gu":"માઇકા વગરની ગોલ્ડન ચમક"},
  "turmeric": {"en":"Turmeric","gu":"હળદર"},
  "besan": {"en":"Besan (gram flour)","gu":"ચણાનો લોટ"},
  "sandalwood": {"en":"Sandalwood","gu":"ચંદન"},
  "rosePowder": {"en":"Rose powder","gu":"ગુલાબ પાવડર"},
  "coconutMilk": {"en":"Coconut milk","gu":"નાળિયેરનું દૂધ"},
  "shea": {"en":"Shea butter","gu":"શિયા બટર"},
  "charcoal": {"en":"Activated charcoal","gu":"એક્ટિવેટેડ ચારકોલ"},
  "neem": {"en":"Neem","gu":"લીમડો"},
  "neemExtract": {"en":"Neem extract / oil","gu":"લીમડાનો અર્ક / તેલ"},
  "tulsi": {"en":"Tulsi (holy basil) extract","gu":"તુલસીનો અર્ક"},
  "soapBase": {"en":"Soap base","gu":"સોપ બેઝ"}
};

/* Offers shown on the homepage */
window.OMFARM_OFFERS = [];

/* Soaps. Optional: bestSeller, isNew, usage {en, gu}, gallery ["images/..."] */
window.OMFARM_PRODUCTS = [
  {
    "id": "ubtan",
    "bestSeller": true,
    "skin": "dull",
    "price": 75,
    "mrp": 120,
    "weight": "100 g",
    "image": "images/products/ubtan.webp",
    "name": {
      "en": "Ubtan Soap",
      "gu": "ઉબટન સાબુ"
    },
    "desc": {
      "en": "A warm, earthy bar inspired by the ubtan ritual. It gently cleanses and polishes, leaving skin looking fresh and smooth.",
      "gu": "પરંપરાગત ઉબટનથી પ્રેરિત સાબુ. ત્વચાને હળવાશથી સાફ કરે છે અને તાજી, મુલાયમ બનાવે છે."
    },
    "ingredients": ["turmeric", "besan", "sandalwood", "rosePowder", "glycerin", "coconutOil", "oliveOil", "castorOil"]
  },
  {
    "id": "sandalwood",
    "skin": "gentle",
    "price": 75,
    "mrp": 120,
    "weight": "100 g",
    "image": "images/products/sandalwood.webp",
    "name": {
      "en": "Sandalwood Soap",
      "gu": "ચંદન સાબુ"
    },
    "desc": {
      "en": "A calm, creamy bar with sandalwood powder and oil for a soft, comfortable feel after every wash.",
      "gu": "ચંદન પાવડર અને તેલવાળો સૌમ્ય સાબુ, જે ન્હાયા પછી ત્વચાને નરમ અને ઠંડક આપે છે."
    },
    "ingredients": ["sandalPowder", "sandalOil", "coconutOil", "oliveOil", "castorOil", "glycerin"]
  },
  {
    "id": "neem-tulsi",
    "skin": "oily",
    "price": 75,
    "mrp": 120,
    "weight": "100 g",
    "image": "images/products/neem-tulsi.webp",
    "name": {
      "en": "Neem Tulsi Soap",
      "gu": "નીમ તુલસી સાબુ"
    },
    "desc": {
      "en": "A handmade bar with neem and tulsi for a fresh, clean feel.",
      "gu": "લીમડો અને તુલસીવાળો હાથે બનાવેલો સાબુ, તાજગીભરી સફાઈ માટે."
    },
    "ingredients": ["neemExtract", "tulsi", "soapBase"]
  },
  {
    "id": "golden",
    "skin": "dull",
    "price": 75,
    "mrp": 120,
    "weight": "100 g",
    "image": "images/products/golden.webp",
    "name": {
      "en": "Golden Soap",
      "gu": "ગોલ્ડન સાબુ"
    },
    "desc": {
      "en": "A celebratory bar with saffron, honey and hibiscus and a subtle golden shimmer.",
      "gu": "કેસર, મધ અને જાસૂદવાળો, હળવી સોનેરી ચમક ધરાવતો ખાસ સાબુ."
    },
    "ingredients": ["saffron", "honey", "hibiscus", "glycerin", "coconutOil", "oliveOil", "castorOil", "shimmer"]
  },
  {
    "id": "charcoal",
    "skin": "oily",
    "price": 75,
    "mrp": 120,
    "weight": "100 g",
    "image": "images/products/charcoal.webp",
    "name": {
      "en": "Charcoal Soap",
      "gu": "ચારકોલ સાબુ"
    },
    "desc": {
      "en": "A rich, earthy bar with activated charcoal and neem that helps lift away daily dirt and excess oil.",
      "gu": "ચારકોલ અને લીમડાવાળો સાબુ, જે રોજિંદો મેલ અને વધારાનું તેલ દૂર કરવામાં મદદ કરે છે."
    },
    "ingredients": ["charcoal", "neem", "glycerin", "coconutOil", "castorOil", "oliveOil", "naturalEO"]
  },
  {
    "id": "saffron",
    "skin": "dull",
    "price": 75,
    "mrp": 120,
    "weight": "100 g",
    "image": "images/products/saffron.webp",
    "name": {
      "en": "Saffron Soap",
      "gu": "કેસર સાબુ"
    },
    "desc": {
      "en": "A handmade saffron bar for your daily bathing ritual.",
      "gu": "રોજના સ્નાન માટે હાથે બનાવેલો કેસર સાબુ."
    },
    "ingredients": ["saffron", "shea", "soapBase"]
  },
  {
    "id": "keshuda",
    "skin": "gentle",
    "price": 75,
    "mrp": 120,
    "weight": "100 g",
    "image": "images/products/keshuda.webp",
    "name": {
      "en": "Keshuda Soap",
      "gu": "કેસુડા સાબુ"
    },
    "desc": {
      "en": "A softly floral bar inspired by the Keshuda flower, with a cool, fresh finish.",
      "gu": "કેસુડાના ફૂલથી પ્રેરિત સાબુ, ઠંડક અને તાજગીનો અનુભવ."
    },
    "ingredients": ["keshuda", "glycerin", "coconutOil", "oliveOil", "castorOil", "naturalFrag"]
  },
  {
    "id": "mogra",
    "skin": "gentle",
    "price": 75,
    "mrp": 120,
    "weight": "100 g",
    "image": "images/products/mogra.webp",
    "name": {
      "en": "Mogra (Jasmine) Soap",
      "gu": "મોગરા સાબુ"
    },
    "desc": {
      "en": "A delicate floral bar with a sweet jasmine fragrance that leaves skin feeling fresh and soft.",
      "gu": "મોગરાની મીઠી સુગંધવાળો સાબુ, ત્વચાને તાજી અને નરમ રાખે છે."
    },
    "ingredients": ["mogra", "glycerin", "coconutOil", "oliveOil", "castorOil", "jasmineOil"]
  },
  {
    "id": "almond",
    "skin": "dry",
    "price": 75,
    "mrp": 120,
    "weight": "100 g",
    "image": "images/products/almond.webp",
    "name": {
      "en": "Almond Soap",
      "gu": "આલ્મન્ડ સાબુ"
    },
    "desc": {
      "en": "A nourishing bar with almond oil and crushed almond that cleanses and gently buffs.",
      "gu": "બદામ તેલ અને પીસેલી બદામવાળો સાબુ, જે સાફ કરવા સાથે હળવું સ્ક્રબ પણ કરે છે."
    },
    "ingredients": ["almondOil", "almond", "coconutOil", "oliveOil", "castorOil", "glycerin", "vitaminE"]
  },
  {
    "id": "rice-milk",
    "skin": "dry",
    "price": 75,
    "mrp": 120,
    "weight": "100 g",
    "image": "images/products/rice-milk.webp",
    "name": {
      "en": "Rice Milk Soap",
      "gu": "રાઇસ મિલ્ક સાબુ"
    },
    "desc": {
      "en": "A silky bar with rice milk and rice powder that softly polishes without a heavy finish.",
      "gu": "ચોખાના દૂધ અને પાવડરવાળો મુલાયમ સાબુ, હળવા સ્ક્રબ સાથે."
    },
    "ingredients": ["riceMilk", "ricePowder", "coconutOil", "oliveOil", "castorOil", "glycerin", "naturalEO"]
  },
  {
    "id": "coconut-milk",
    "skin": "dry",
    "price": 75,
    "mrp": 120,
    "weight": "100 g",
    "image": "images/products/coconut-milk.webp",
    "name": {
      "en": "Coconut Milk Soap",
      "gu": "કોકોનટ મિલ્ક સાબુ"
    },
    "desc": {
      "en": "A creamy bar with coconut milk and shea butter for dry-feeling skin.",
      "gu": "નાળિયેરના દૂધ અને શિયા બટરવાળો ક્રીમી સાબુ, સૂકી ત્વચા માટે."
    },
    "ingredients": ["coconutMilk", "coconutOil", "oliveOil", "castorOil", "glycerin", "shea"]
  }
];
