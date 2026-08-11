const BRANCHES = {
  DEFENCE_COLONY: "defence-colony",
  LPU_GATE: "lpu-gate",
  LPU_CAMPUS: "lpu-campus"
};
const ALL_BRANCHES = Object.values(BRANCHES);
// The Defence Colony flagship and the Green Valley Colony/LPU Gate outlet are both
// full-service multi-cuisine restaurants (confirmed by an in-store menu board photo
// on the LPU Gate outlet's Google Maps listing). The LPU Campus outlet is a smaller
// canteen counter, so it only carries the quicker, simpler items.
const FULL_SERVICE = [BRANCHES.DEFENCE_COLONY, BRANCHES.LPU_GATE];

const categories = [
  { id: "pizza", name: "Pizza" },
  { id: "burgers", name: "Burgers" },
  { id: "chinese", name: "Chinese Starters" },
  { id: "momos", name: "Momos" },
  { id: "wraps", name: "Wraps & Kathi Rolls" },
  { id: "sandwiches", name: "Sandwiches & Subs" },
  { id: "bowls", name: "Rice Bowls & Fried Rice" },
  { id: "noodles", name: "Noodles" },
  { id: "pasta", name: "Baked Pasta" },
  { id: "burritos", name: "Burritos & Tacos" },
  { id: "sides", name: "Fries & Garlic Bread" },
  { id: "salads", name: "Salads & Raita" },
  { id: "chaap", name: "Chaap" },
  { id: "biryani", name: "Biryani" },
  { id: "maincourse", name: "Main Course" },
  { id: "tandoori", name: "Tandoori & Crispy Chicken" },
  { id: "breads", name: "Breads" },
  { id: "combos", name: "Combo Meals & Thali" },
  { id: "beverages", name: "Beverages" },
  { id: "shakes", name: "Shakes & Krushers" },
  { id: "desserts", name: "Desserts" }
];

// Every price below is transcribed directly from a photographed in-store menu
// board (Google Maps photo, Feb 2026, Oven Xpress - Green Valley Colony/LPU Gate
// outlet). Where the board lists Half/Full, Regular/Family or S/M/L pricing, the
// smallest/base size is used as this site's single per-item price (matches a
// standard single order; no size picker in this build). This is a curated subset
// of the full in-store menu (which runs to 250+ line items across these same
// sections) chosen to keep the online menu browsable.
const items = [
  // Pizza
  { id: "pz1", category: "pizza", name: "Margherita Pizza (Only Cheese)", description: "Classic tomato base with cheese, Regular size", price: 130, veg: true, emoji: "🍕", branches: ALL_BRANCHES },
  { id: "pz2", category: "pizza", name: "Onion Capsicum Pizza", description: "Regular size, topped with onion & capsicum", price: 130, veg: true, emoji: "🍕", branches: ALL_BRANCHES },
  { id: "pz3", category: "pizza", name: "Cheese N Corn Pizza", description: "Regular size, loaded with cheese & sweet corn", price: 140, veg: true, emoji: "🍕", branches: ALL_BRANCHES },
  { id: "pz4", category: "pizza", name: "Mix Veg Special Pizza", description: "Regular size, capsicum, onion, corn & mushroom", price: 150, veg: true, emoji: "🍕", popular: true, branches: ALL_BRANCHES },
  { id: "pz5", category: "pizza", name: "Farm House Pizza", description: "Regular size, garden-fresh vegetable medley", price: 160, veg: true, emoji: "🍕", popular: true, branches: ALL_BRANCHES },
  { id: "pz6", category: "pizza", name: "Oven Xpress Special Pizza", description: "Regular size, the house signature loaded veg pizza", price: 180, veg: true, emoji: "🍕", popular: true, branches: ALL_BRANCHES },
  { id: "pz7", category: "pizza", name: "Chicken Tikka Pizza", description: "Regular size, tandoori chicken tikka & mozzarella", price: 210, veg: false, emoji: "🍕", popular: true, branches: FULL_SERVICE },
  { id: "pz8", category: "pizza", name: "Oven Special Pizza (Non-Veg)", description: "Regular size, the house signature loaded non-veg pizza", price: 220, veg: false, emoji: "🍕", branches: FULL_SERVICE },

  // Burgers
  { id: "bg1", category: "burgers", name: "Aloo Tikki Burger", description: "Classic spiced potato patty burger", price: 40, veg: true, emoji: "🍔", popular: true, branches: ALL_BRANCHES },
  { id: "bg2", category: "burgers", name: "Cheese Burger", description: "Aloo tikki patty with melted cheese", price: 60, veg: true, emoji: "🍔", popular: true, branches: ALL_BRANCHES },
  { id: "bg3", category: "burgers", name: "Paneer Burger", description: "Crispy paneer patty burger", price: 80, veg: true, emoji: "🍔", branches: ALL_BRANCHES },
  { id: "bg4", category: "burgers", name: "Veg Maharaja Burger", description: "Big, loaded double veg patty burger", price: 80, veg: true, emoji: "🍔", branches: ALL_BRANCHES },
  { id: "bg5", category: "burgers", name: "Chicken Burger", description: "Classic grilled chicken patty burger", price: 90, veg: false, emoji: "🍔", popular: true, branches: ALL_BRANCHES },
  { id: "bg6", category: "burgers", name: "Chicken Cheese Burger", description: "Chicken patty with melted cheese", price: 110, veg: false, emoji: "🍔", branches: ALL_BRANCHES },
  { id: "bg7", category: "burgers", name: "Chicken Maharaja Burger", description: "Big, loaded double chicken patty burger", price: 130, veg: false, emoji: "🍔", branches: ALL_BRANCHES },

  // Chinese Starters
  { id: "ch1", category: "chinese", name: "Veg Manchurian (Dry)", description: "Fried vegetable dumplings tossed in Indo-Chinese sauce", price: 100, veg: true, emoji: "🥢", branches: FULL_SERVICE },
  { id: "ch2", category: "chinese", name: "Paneer Manchurian", description: "Crispy paneer tossed in tangy Manchurian sauce", price: 130, veg: true, emoji: "🥢", branches: FULL_SERVICE },
  { id: "ch3", category: "chinese", name: "Crispy Corn (With Sauce)", description: "Crispy fried corn tossed in house sauce", price: 130, veg: true, emoji: "🌽", branches: FULL_SERVICE },
  { id: "ch4", category: "chinese", name: "Paneer 65", description: "Spicy deep-fried paneer, South Indian style", price: 220, veg: true, emoji: "🥢", branches: FULL_SERVICE },
  { id: "ch5", category: "chinese", name: "Veg Spring Roll", description: "Crispy rolls stuffed with mixed vegetables", price: 100, veg: true, emoji: "🥢", branches: FULL_SERVICE },
  { id: "ch6", category: "chinese", name: "Chilli Chicken", description: "Wok-tossed chicken in spicy chilli sauce, Half", price: 210, veg: false, emoji: "🌶️", popular: true, branches: FULL_SERVICE },
  { id: "ch7", category: "chinese", name: "Chicken 65", description: "Spicy deep-fried chicken, South Indian style, Half", price: 210, veg: false, emoji: "🌶️", branches: FULL_SERVICE },
  { id: "ch8", category: "chinese", name: "Chicken Spring Roll", description: "Crispy rolls stuffed with seasoned chicken", price: 120, veg: false, emoji: "🥢", branches: FULL_SERVICE },

  // Momos
  { id: "mo1", category: "momos", name: "Veg Steam Momos (7 pc)", description: "Classic steamed vegetable momos", price: 80, veg: true, emoji: "🥟", branches: ALL_BRANCHES },
  { id: "mo2", category: "momos", name: "Paneer Steam Momos (7 pc)", description: "Steamed momos stuffed with spiced paneer", price: 90, veg: true, emoji: "🥟", branches: ALL_BRANCHES },
  { id: "mo3", category: "momos", name: "Veg Chilli Momo", description: "Steamed veg momos tossed in chilli sauce", price: 90, veg: true, emoji: "🥟", popular: true, branches: ALL_BRANCHES },
  { id: "mo4", category: "momos", name: "Chicken Steam Momos (7 pc)", description: "Classic steamed chicken momos", price: 110, veg: false, emoji: "🥟", branches: ALL_BRANCHES },
  { id: "mo5", category: "momos", name: "Chicken Kurkure Momos (7 pc)", description: "Crunchy-coated fried chicken momos", price: 130, veg: false, emoji: "🥟", popular: true, branches: ALL_BRANCHES },

  // Wraps & Kathi Rolls
  { id: "wr1", category: "wraps", name: "Veggie Wrap", description: "Fresh vegetables rolled in a soft tortilla", price: 70, veg: true, emoji: "🌯", branches: ALL_BRANCHES },
  { id: "wr2", category: "wraps", name: "Cheese Corn Wrap", description: "Cheesy corn filling in a soft wrap", price: 80, veg: true, emoji: "🌯", branches: ALL_BRANCHES },
  { id: "wr3", category: "wraps", name: "Paneer Tikka Wrap", description: "Tandoori paneer tikka rolled with mint chutney", price: 100, veg: true, emoji: "🌯", branches: ALL_BRANCHES },
  { id: "wr4", category: "wraps", name: "Chicken Tikka Wrap", description: "Tandoori chicken tikka rolled with mint chutney", price: 120, veg: false, emoji: "🌯", popular: true, branches: ALL_BRANCHES },
  { id: "wr5", category: "wraps", name: "Veg Kathi Roll", description: "Spiced vegetables rolled in a rumali roti", price: 60, veg: true, emoji: "🌯", branches: ALL_BRANCHES },
  { id: "wr6", category: "wraps", name: "Paneer Kathi Roll", description: "Spiced paneer rolled in a rumali roti", price: 80, veg: true, emoji: "🌯", branches: ALL_BRANCHES },
  { id: "wr7", category: "wraps", name: "Chicken Tikka Kathi Roll", description: "Tandoori chicken tikka rolled in a rumali roti", price: 130, veg: false, emoji: "🌯", branches: ALL_BRANCHES },

  // Sandwiches & Subs
  { id: "sw1", category: "sandwiches", name: "Veg Grilled Sandwich", description: "Grilled sandwich loaded with fresh vegetables", price: 100, veg: true, emoji: "🥪", branches: ALL_BRANCHES },
  { id: "sw2", category: "sandwiches", name: "Paneer Cheese Sandwich", description: "Grilled sandwich with spiced paneer & cheese", price: 120, veg: true, emoji: "🥪", branches: ALL_BRANCHES },
  { id: "sw3", category: "sandwiches", name: "Chicken Sandwich", description: "Grilled sandwich with seasoned chicken", price: 150, veg: false, emoji: "🥪", branches: ALL_BRANCHES },
  { id: "sw4", category: "sandwiches", name: "Aloo Tikki Sub", description: "Footlong sub loaded with spiced potato tikki", price: 90, veg: true, emoji: "🥖", branches: FULL_SERVICE },
  { id: "sw5", category: "sandwiches", name: "Chicken Sub", description: "Footlong sub loaded with seasoned chicken", price: 110, veg: false, emoji: "🥖", branches: FULL_SERVICE },
  { id: "sw6", category: "sandwiches", name: "Tandoori Chicken Sub", description: "Footlong sub with tandoori chicken chunks", price: 130, veg: false, emoji: "🥖", branches: FULL_SERVICE },

  // Rice Bowls & Fried Rice
  { id: "rb1", category: "bowls", name: "Veg Fried Rice", description: "Wok-tossed rice with mixed vegetables", price: 80, veg: true, emoji: "🍚", branches: ALL_BRANCHES },
  { id: "rb2", category: "bowls", name: "Paneer Fried Rice", description: "Wok-tossed rice with spiced paneer", price: 120, veg: true, emoji: "🍚", branches: ALL_BRANCHES },
  { id: "rb3", category: "bowls", name: "Chicken Fried Rice", description: "Wok-tossed rice with soy-chilli chicken", price: 130, veg: false, emoji: "🍚", popular: true, branches: ALL_BRANCHES },
  { id: "rb4", category: "bowls", name: "Veg Rice Bowl", description: "Steamed rice bowl with mixed vegetables & sauce", price: 70, veg: true, emoji: "🍚", branches: ALL_BRANCHES },
  { id: "rb5", category: "bowls", name: "Fried Paneer Rice Bowl", description: "Rice bowl topped with crispy fried paneer", price: 100, veg: true, emoji: "🍚", popular: true, branches: ALL_BRANCHES },
  { id: "rb6", category: "bowls", name: "Chicken Rice Bowl", description: "Rice bowl topped with soy-chilli chicken", price: 120, veg: false, emoji: "🍚", branches: ALL_BRANCHES },

  // Noodles
  { id: "nd1", category: "noodles", name: "Veg Noodles", description: "Soft noodles tossed with wholesome vegetables", price: 80, veg: true, emoji: "🍜", branches: FULL_SERVICE },
  { id: "nd2", category: "noodles", name: "Hakka Noodles", description: "Indo-Chinese noodles tossed with veggies", price: 120, veg: true, emoji: "🍜", branches: FULL_SERVICE },
  { id: "nd3", category: "noodles", name: "Cheese Garlic Noodles", description: "Noodles infused with garlic, topped with cheese", price: 120, veg: true, emoji: "🍜", branches: FULL_SERVICE },
  { id: "nd4", category: "noodles", name: "Chicken Hakka Noodles", description: "Indo-Chinese noodles tossed with chicken", price: 140, veg: false, emoji: "🍜", branches: FULL_SERVICE },

  // Baked Pasta
  { id: "pa1", category: "pasta", name: "White Sauce Pasta", description: "Creamy white sauce, herbs & vegetables", price: 120, veg: true, emoji: "🍝", branches: FULL_SERVICE },
  { id: "pa2", category: "pasta", name: "Red Sauce Pasta", description: "Classic tomato-basil arrabbiata style", price: 120, veg: true, emoji: "🍝", popular: true, branches: FULL_SERVICE },
  { id: "pa3", category: "pasta", name: "Mushroom Pasta", description: "Sauteed mushrooms in a baked pasta bake", price: 130, veg: true, emoji: "🍝", branches: FULL_SERVICE },
  { id: "pa4", category: "pasta", name: "Chicken White Sauce Pasta", description: "Grilled chicken in a creamy white sauce bake", price: 130, veg: false, emoji: "🍝", branches: FULL_SERVICE },
  { id: "pa5", category: "pasta", name: "Chicken Spaghetti Pasta", description: "Spaghetti tossed with chicken in house sauce", price: 160, veg: false, emoji: "🍝", branches: FULL_SERVICE },

  // Burritos & Tacos
  { id: "bt1", category: "burritos", name: "Veg Burrito", description: "Rice, beans & vegetables wrapped burrito-style", price: 120, veg: true, emoji: "🌯", branches: FULL_SERVICE },
  { id: "bt2", category: "burritos", name: "Chicken Burrito", description: "Rice, beans & seasoned chicken wrapped burrito-style", price: 140, veg: false, emoji: "🌯", branches: FULL_SERVICE },
  { id: "bt3", category: "burritos", name: "Veg Tacos", description: "Crispy taco shells loaded with vegetables", price: 100, veg: true, emoji: "🌮", branches: FULL_SERVICE },
  { id: "bt4", category: "burritos", name: "Chicken Tacos", description: "Crispy taco shells loaded with seasoned chicken", price: 140, veg: false, emoji: "🌮", branches: FULL_SERVICE },

  // Fries & Garlic Bread
  { id: "sd1", category: "sides", name: "Masala Fries (Peri-Peri)", description: "Crispy fries tossed in peri-peri masala", price: 80, veg: true, emoji: "🍟", popular: true, branches: ALL_BRANCHES },
  { id: "sd2", category: "sides", name: "Salted Fries (Plain)", description: "Golden fries, lightly salted", price: 80, veg: true, emoji: "🍟", branches: ALL_BRANCHES },
  { id: "sd3", category: "sides", name: "Pizza Fries", description: "Fries loaded with pizza sauce & melted cheese", price: 140, veg: true, emoji: "🍟", branches: ALL_BRANCHES },
  { id: "sd4", category: "sides", name: "Cheese Garlic Bread", description: "Toasted bread loaded with garlic butter & cheese", price: 100, veg: true, emoji: "🥖", branches: ALL_BRANCHES },
  { id: "sd5", category: "sides", name: "Chicken Stuffed Garlic Bread", description: "Garlic bread stuffed with seasoned chicken", price: 150, veg: false, emoji: "🥖", branches: FULL_SERVICE },

  // Salads & Raita
  { id: "sl1", category: "salads", name: "Green Salad", description: "Fresh cucumber, tomato & lettuce", price: 50, veg: true, emoji: "🥗", branches: FULL_SERVICE },
  { id: "sl2", category: "salads", name: "Boondi Raita", description: "Chilled yoghurt with crispy boondi", price: 60, veg: true, emoji: "🥗", branches: FULL_SERVICE },
  { id: "sl3", category: "salads", name: "Masala Papad Salad", description: "Crispy papad topped with onion, tomato & spices", price: 100, veg: true, emoji: "🥗", branches: FULL_SERVICE },
  { id: "sl4", category: "salads", name: "Chicken Tikka Salad", description: "Fresh greens topped with grilled chicken tikka", price: 200, veg: false, emoji: "🥗", branches: FULL_SERVICE },

  // Chaap
  { id: "cp1", category: "chaap", name: "Tandoori Chaap", description: "Soy chaap marinated & grilled tandoori style", price: 100, veg: true, emoji: "🍢", popular: true, branches: FULL_SERVICE },
  { id: "cp2", category: "chaap", name: "Malai Chaap", description: "Soy chaap in a creamy malai marinade", price: 120, veg: true, emoji: "🍢", branches: FULL_SERVICE },
  { id: "cp3", category: "chaap", name: "Afgani Chaap", description: "Soy chaap in a mild, creamy Afgani marinade", price: 120, veg: true, emoji: "🍢", branches: FULL_SERVICE },
  { id: "cp4", category: "chaap", name: "Pudina Chaap", description: "Soy chaap marinated in mint & spices", price: 120, veg: true, emoji: "🍢", branches: FULL_SERVICE },

  // Biryani
  { id: "bi1", category: "biryani", name: "Hyderabadi Veg Biryani", description: "Fragrant basmati rice with mixed vegetables, Half", price: 80, veg: true, emoji: "🍛", branches: FULL_SERVICE },
  { id: "bi2", category: "biryani", name: "Hyderabadi Paneer Biryani", description: "Fragrant basmati rice with paneer, Half", price: 100, veg: true, emoji: "🍛", branches: FULL_SERVICE },
  { id: "bi3", category: "biryani", name: "Hyderabadi Chicken Biryani", description: "Fragrant basmati rice with chicken, Half", price: 130, veg: false, emoji: "🍛", popular: true, branches: FULL_SERVICE },
  { id: "bi4", category: "biryani", name: "Chicken Handi Biryani", description: "Slow-cooked chicken biryani served in a handi", price: 250, veg: false, emoji: "🍛", branches: FULL_SERVICE },

  // Main Course
  { id: "mc1", category: "maincourse", name: "Dal Makhni", description: "Slow-cooked black lentils in butter & cream, Half", price: 80, veg: true, emoji: "🍲", popular: true, branches: FULL_SERVICE },
  { id: "mc2", category: "maincourse", name: "Matar Paneer", description: "Paneer & green peas in a tomato gravy, Half", price: 120, veg: true, emoji: "🍲", branches: FULL_SERVICE },
  { id: "mc3", category: "maincourse", name: "Shahi Paneer", description: "Paneer in a rich, creamy shahi gravy, Half", price: 120, veg: true, emoji: "🍲", branches: FULL_SERVICE },
  { id: "mc4", category: "maincourse", name: "Paneer Butter Masala", description: "Paneer in a buttery tomato gravy, Half", price: 150, veg: true, emoji: "🍲", branches: FULL_SERVICE },
  { id: "mc5", category: "maincourse", name: "Kadai Paneer", description: "Paneer & bell peppers in a spiced kadai gravy, Half", price: 150, veg: true, emoji: "🍲", branches: FULL_SERVICE },
  { id: "mc6", category: "maincourse", name: "Butter Chicken", description: "Tandoori chicken in a rich buttery tomato gravy, Half", price: 310, veg: false, emoji: "🍲", popular: true, branches: FULL_SERVICE },
  { id: "mc7", category: "maincourse", name: "Kadai Chicken", description: "Chicken & bell peppers in a spiced kadai gravy, Half", price: 310, veg: false, emoji: "🍲", branches: FULL_SERVICE },
  { id: "mc8", category: "maincourse", name: "Chicken Lababdar", description: "Chicken in a rich, spiced tomato-onion gravy, Half", price: 330, veg: false, emoji: "🍲", branches: FULL_SERVICE },

  // Tandoori & Crispy Chicken
  { id: "td1", category: "tandoori", name: "Tandoori Chicken", description: "Charcoal-grilled marinated chicken, Half", price: 210, veg: false, emoji: "🍗", popular: true, branches: FULL_SERVICE },
  { id: "td2", category: "tandoori", name: "Chicken Malai Tikka", description: "Creamy malai-marinated grilled chicken tikka, Half", price: 240, veg: false, emoji: "🍗", branches: FULL_SERVICE },
  { id: "td3", category: "tandoori", name: "Achari Chicken Tikka", description: "Pickle-spiced grilled chicken tikka, Half", price: 240, veg: false, emoji: "🍗", branches: FULL_SERVICE },
  { id: "td4", category: "tandoori", name: "Chicken Wings", description: "Crispy fried chicken wings, Small", price: 180, veg: false, emoji: "🍗", popular: true, branches: FULL_SERVICE },
  { id: "td5", category: "tandoori", name: "Chicken Popcorn", description: "Bite-sized crispy fried chicken poppers, Small", price: 160, veg: false, emoji: "🍗", branches: ALL_BRANCHES },
  { id: "td6", category: "tandoori", name: "Chicken Bucket", description: "Bucket of assorted crispy fried chicken pieces", price: 249, veg: false, emoji: "🍗", branches: FULL_SERVICE },

  // Breads
  { id: "br1", category: "breads", name: "Tandoori Roti", description: "Whole-wheat bread from the tandoor", price: 12, veg: true, emoji: "🫓", branches: FULL_SERVICE },
  { id: "br2", category: "breads", name: "Butter Naan", description: "Soft leavened bread brushed with butter", price: 40, veg: true, emoji: "🫓", popular: true, branches: FULL_SERVICE },
  { id: "br3", category: "breads", name: "Garlic Naan", description: "Soft leavened bread topped with garlic & butter", price: 40, veg: true, emoji: "🫓", branches: FULL_SERVICE },
  { id: "br4", category: "breads", name: "Aloo Prantha", description: "Whole-wheat flatbread stuffed with spiced potato", price: 30, veg: true, emoji: "🫓", branches: FULL_SERVICE },
  { id: "br5", category: "breads", name: "Paneer Prantha", description: "Whole-wheat flatbread stuffed with spiced paneer", price: 50, veg: true, emoji: "🫓", branches: FULL_SERVICE },
  { id: "br6", category: "breads", name: "Onion Kulcha", description: "Soft leavened bread stuffed with spiced onion", price: 60, veg: true, emoji: "🫓", branches: FULL_SERVICE },

  // Combo Meals & Thali
  { id: "cm1", category: "combos", name: "Dal Makhni Combo", description: "Dal makhni with pulao, 3 roti or butter naan", price: 70, veg: true, emoji: "🍱", branches: FULL_SERVICE },
  { id: "cm2", category: "combos", name: "Shahi Paneer Combo", description: "Shahi paneer with pulao, 3 roti or butter naan", price: 110, veg: true, emoji: "🍱", branches: FULL_SERVICE },
  { id: "cm3", category: "combos", name: "Paneer Butter Masala Combo", description: "Paneer butter masala with pulao, 3 roti or butter naan", price: 120, veg: true, emoji: "🍱", popular: true, branches: FULL_SERVICE },
  { id: "cm4", category: "combos", name: "Butter Chicken Combo", description: "Butter chicken with pulao, 3 roti or butter naan", price: 160, veg: false, emoji: "🍱", popular: true, branches: FULL_SERVICE },
  { id: "cm5", category: "combos", name: "Veg Thali", description: "Assorted vegetable curries, dal, rice, roti & salad", price: 100, veg: true, emoji: "🍱", branches: FULL_SERVICE },
  { id: "cm6", category: "combos", name: "Non-Veg Thali (Extreme Indiana)", description: "Butter chicken, dal makhni, 2 chapati, rice, raita & salad", price: 160, veg: false, emoji: "🍱", branches: FULL_SERVICE },

  // Beverages
  { id: "bv1", category: "beverages", name: "Vanilla Blue Mojito", description: "House special blue vanilla mojito", price: 60, veg: true, emoji: "🥤", popular: true, branches: ALL_BRANCHES },
  { id: "bv2", category: "beverages", name: "Fresh Lime Soda", description: "Sweet, salted or plain", price: 60, veg: true, emoji: "🍋", branches: ALL_BRANCHES },
  { id: "bv3", category: "beverages", name: "Masala Lemonade", description: "Tangy spiced lemonade", price: 70, veg: true, emoji: "🍋", branches: ALL_BRANCHES },
  { id: "bv4", category: "beverages", name: "Salted Lassi", description: "Chilled, churned yoghurt drink", price: 60, veg: true, emoji: "🥛", branches: ALL_BRANCHES },
  { id: "bv5", category: "beverages", name: "Sweet Lassi", description: "Chilled, sweetened yoghurt drink", price: 60, veg: true, emoji: "🥛", branches: ALL_BRANCHES },
  { id: "bv6", category: "beverages", name: "Assam Tea", description: "Classic hot masala chai", price: 30, veg: true, emoji: "☕", branches: ALL_BRANCHES },
  { id: "bv7", category: "beverages", name: "Cold Coffee", description: "Chilled blended coffee topped with cream", price: 90, veg: true, emoji: "☕", popular: true, branches: ALL_BRANCHES },

  // Shakes & Krushers
  { id: "sk1", category: "shakes", name: "Vanilla Krusher", description: "Thick blended vanilla milkshake", price: 80, veg: true, emoji: "🥤", branches: ALL_BRANCHES },
  { id: "sk2", category: "shakes", name: "Chocolate Krusher", description: "Thick blended chocolate milkshake", price: 80, veg: true, emoji: "🥤", branches: ALL_BRANCHES },
  { id: "sk3", category: "shakes", name: "Oreo Krusher", description: "Thick blended milkshake loaded with Oreo cookies", price: 90, veg: true, emoji: "🥤", popular: true, branches: ALL_BRANCHES },
  { id: "sk4", category: "shakes", name: "Strawberry Krusher", description: "Thick blended fresh strawberry milkshake", price: 90, veg: true, emoji: "🥤", branches: ALL_BRANCHES },
  { id: "sk5", category: "shakes", name: "Nutella Shake", description: "Rich chocolate-hazelnut shake", price: 150, veg: true, emoji: "🥤", branches: ALL_BRANCHES },
  { id: "sk6", category: "shakes", name: "Ferrero Rocher Krusher", description: "Indulgent chocolate-hazelnut praline shake", price: 150, veg: true, emoji: "🥤", popular: true, branches: ALL_BRANCHES },

  // Desserts
  { id: "ds1", category: "desserts", name: "Choco Lava Cake", description: "Warm molten chocolate cake with a gooey center", price: 50, veg: true, emoji: "🍫", popular: true, branches: ALL_BRANCHES },
  { id: "ds2", category: "desserts", name: "Gulab Jamun (2 pc)", description: "Soft milk-solid dumplings in rose-cardamom syrup", price: 60, veg: true, emoji: "🍡", branches: ALL_BRANCHES },
  { id: "ds3", category: "desserts", name: "Ice Cream", description: "Choice of classic flavours, single scoop", price: 60, veg: true, emoji: "🍨", branches: ALL_BRANCHES },
  { id: "ds4", category: "desserts", name: "Hot Brownie with Ice Cream", description: "Warm fudgy brownie topped with ice cream", price: 70, veg: true, emoji: "🍪", popular: true, branches: ALL_BRANCHES },
  { id: "ds5", category: "desserts", name: "Pancake", description: "Fluffy pancakes with syrup", price: 120, veg: true, emoji: "🥞", branches: ALL_BRANCHES }
];

module.exports = { categories, items, BRANCHES };
