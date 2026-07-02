export const MENU_CATEGORIES = [
  { id: "nonveg",  label: "Non-Veg Curries",    emoji: "🍗" },
  { id: "plate",   label: "Non-Veg Plates",      emoji: "🍽️" },
  { id: "special", label: "Special Non-Veg",     emoji: "⭐" },
  { id: "handi",   label: "Handi Special",        emoji: "🫕" },
  { id: "snacks",  label: "Snacks",              emoji: "🥘" },
  { id: "roti",    label: "Roti / Bread",        emoji: "🫓" },
  { id: "veg",     label: "Veg Special",         emoji: "🌿" },
  { id: "rice",    label: "Rice",                emoji: "🍚" },
];

export const MENU_ITEMS = [
  // NON-VEG CURRIES
  { id:"nv1", cat:"nonveg", name:"Chicken Boiler",           full:280, half:180 },
  { id:"nv2", cat:"nonveg", name:"Chicken Desi / Kale Kombda",full:300, half:200 },
  { id:"nv3", cat:"nonveg", name:"Mutton",                   full:350, half:220 },
  { id:"nv4", cat:"nonveg", name:"Machhi Fry",               full:350, half:200 },
  { id:"nv5", cat:"nonveg", name:"Machhi Curry Fry (Katla)", full:350, half:200 },
  { id:"nv6", cat:"nonveg", name:"Machhi Curry",             full:300, half:180 },
  { id:"nv7", cat:"nonveg", name:"Kharda Mutton",            full:400, half:240 },
  { id:"nv8", cat:"nonveg", name:"Gavrani Chicken (Gravy)",  full:350, half:200 },
  // PLATES
  { id:"pl1", cat:"plate",  name:"Mutton Plate",             full:330, half:null },
  { id:"pl2", cat:"plate",  name:"Chicken Plate",            full:200, half:null },
  { id:"pl3", cat:"plate",  name:"Chicken Pakoda",           full:180, half:null },
  { id:"pl4", cat:"plate",  name:"Egg Boil Plate",           full:35,  half:null },
  { id:"pl5", cat:"plate",  name:"Egg Tawa Fry Plate",       full:40,  half:null },
  { id:"pl6", cat:"plate",  name:"Omelette",                 full:60,  half:null },
  { id:"pl7", cat:"plate",  name:"Egg Masala Plate",         full:140, half:null },
  // SPECIAL NON-VEG
  { id:"sp1", cat:"special",name:"Chicken Curry",            full:220, half:120 },
  { id:"sp2", cat:"special",name:"Chicken Masala",           full:220, half:120 },
  { id:"sp3", cat:"special",name:"Mutton Curry",             full:350, half:200 },
  { id:"sp4", cat:"special",name:"Anda Anda Curry",          full:140, half:null },
  { id:"sp5", cat:"special",name:"Mutton Masala",            full:350, half:200 },
  { id:"sp6", cat:"special",name:"Egg Curry",                full:120, half:70  },
  { id:"sp7", cat:"special",name:"Egg Masala",               full:120, half:70  },
  // HANDI
  { id:"hd1", cat:"handi",  name:"Chicken Handi",            full:700, half:400 },
  { id:"hd2", cat:"handi",  name:"Anda Handi (18 Eggs)",     full:600, half:350 },
  // SNACKS
  { id:"sn1", cat:"snacks", name:"Papad Roasted",            full:20,  half:null },
  { id:"sn2", cat:"snacks", name:"Papad Fry",                full:25,  half:null },
  { id:"sn3", cat:"snacks", name:"Papad Masala",             full:40,  half:null },
  { id:"sn4", cat:"snacks", name:"Paneer Pakoda (12 pcs)",   full:140, half:null },
  { id:"sn5", cat:"snacks", name:"Paneer Anda Curry",        full:140, half:null },
  { id:"sn6", cat:"snacks", name:"Paneer Fry",               full:80,  half:null },
  { id:"sn7", cat:"snacks", name:"Paneer Lapeta",            full:180, half:null },
  // ROTI
  { id:"rt1", cat:"roti",   name:"Tawa Roti",                full:10,  half:null },
  { id:"rt2", cat:"roti",   name:"Kadak Roti",               full:12,  half:null },
  { id:"rt3", cat:"roti",   name:"Butter Roti",              full:20,  half:null },
  // VEG SPECIAL
  { id:"vg1", cat:"veg",    name:"Dal Fry",                  full:100, half:60  },
  { id:"vg2", cat:"veg",    name:"Dal Tadka",                full:120, half:70  },
  { id:"vg3", cat:"veg",    name:"Chole Dal",                full:90,  half:50  },
  { id:"vg4", cat:"veg",    name:"Paneer Masala",            full:200, half:120 },
  { id:"vg5", cat:"veg",    name:"P.B.M.",                   full:220, half:null },
  { id:"vg6", cat:"veg",    name:"Paneer Kolhapuri",         full:240, half:null },
  { id:"vg7", cat:"veg",    name:"Kadhai Paneer",            full:240, half:null },
  { id:"vg8", cat:"veg",    name:"Sev Bhaji",                full:120, half:70  },
  { id:"vg9", cat:"veg",    name:"Masala Sev Bhaji",         full:120, half:70  },
  { id:"vg10",cat:"veg",    name:"Tamatar Chutney",          full:100, half:null },
  // RICE
  { id:"rc1", cat:"rice",   name:"Plain Rice (Saada)",       full:90,  half:55  },
  { id:"rc2", cat:"rice",   name:"Jeera Rice",               full:110, half:70  },
  { id:"rc3", cat:"rice",   name:"Jeera Garlic Rice",        full:130, half:80  },
  { id:"rc4", cat:"rice",   name:"Butter Jeera Rice",        full:130, half:80  },
  { id:"rc5", cat:"rice",   name:"Masala Rice",              full:150, half:null },
  { id:"rc6", cat:"rice",   name:"Fried Rice",               full:150, half:null },
  { id:"rc7", cat:"rice",   name:"Paneer Masala Rice",       full:160, half:null },
];

export const INVENTORY_DEFAULTS = [
  { id:"i1",  name:"Chicken (kg)",         unit:"kg",  reorder:5,  cost:220, category:"meat",      qty:0 },
  { id:"i2",  name:"Mutton (kg)",           unit:"kg",  reorder:3,  cost:600, category:"meat",      qty:0 },
  { id:"i3",  name:"Fish (kg)",             unit:"kg",  reorder:2,  cost:300, category:"meat",      qty:0 },
  { id:"i4",  name:"Eggs",                  unit:"pcs", reorder:50, cost:7,   category:"dairy",     qty:0 },
  { id:"i5",  name:"Paneer (kg)",           unit:"kg",  reorder:2,  cost:320, category:"dairy",     qty:0 },
  { id:"i6",  name:"Oil (L)",               unit:"L",   reorder:5,  cost:140, category:"oil",       qty:0 },
  { id:"i7",  name:"Rice (kg)",             unit:"kg",  reorder:10, cost:55,  category:"grain",     qty:0 },
  { id:"i8",  name:"Wheat Flour (kg)",      unit:"kg",  reorder:5,  cost:35,  category:"grain",     qty:0 },
  { id:"i9",  name:"Onion (kg)",            unit:"kg",  reorder:5,  cost:40,  category:"vegetable", qty:0 },
  { id:"i10", name:"Tomato (kg)",           unit:"kg",  reorder:3,  cost:50,  category:"vegetable", qty:0 },
  { id:"i11", name:"Spice Mix (kg)",        unit:"kg",  reorder:1,  cost:400, category:"spice",     qty:0 },
  { id:"i12", name:"Butter (kg)",           unit:"kg",  reorder:1,  cost:520, category:"dairy",     qty:0 },
  { id:"i13", name:"LPG Cylinder",          unit:"pcs", reorder:1,  cost:900, category:"fuel",      qty:0 },
  { id:"i14", name:"Charcoal (kg)",         unit:"kg",  reorder:10, cost:30,  category:"fuel",      qty:0 },
  { id:"i15", name:"Coriander / Herbs (kg)",unit:"kg",  reorder:1,  cost:80,  category:"vegetable", qty:0 },
  { id:"i16", name:"Ginger-Garlic Paste (kg)",unit:"kg",reorder:1, cost:180, category:"spice",     qty:0 },
];

export const EXPENSE_CATEGORIES = [
  "raw material", "utilities", "rent", "salary", "maintenance",
  "transport", "marketing", "equipment", "packaging", "other"
];

export const STAFF_ROLES = ["Head Cook", "Cook Helper", "Waiter", "Cashier", "Cleaner", "Manager", "Owner"];
