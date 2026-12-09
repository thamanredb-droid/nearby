/**
 * Seeded sample places — the demo data source.
 *
 * Shape matches the fields a real Places API integration would produce, so
 * js/places.js can swap providers without touching the UI. Every record is
 * fictional but geographically plausible (real Bengaluru neighbourhoods).
 */

export const CATEGORIES = {
  restaurant: { label: "Restaurants", plural: "Restaurants", icon: "🍽️", color: "#ff7a45", blurb: "Eat, dine, take away" },
  cafe:       { label: "Cafes",       plural: "Cafes",       icon: "☕", color: "#e0a45e", blurb: "Coffee and a seat" },
  bakery:     { label: "Bakeries",    plural: "Bakeries",    icon: "🥐", color: "#f2c14e", blurb: "Fresh bakes daily" },
  bar:        { label: "Bars",        plural: "Bars",        icon: "🍸", color: "#a06bff", blurb: "Drinks and nights out" },
  salon:      { label: "Salons",      plural: "Salons",      icon: "💇", color: "#ff5c9e", blurb: "Hair, nails, grooming" },
  spa:        { label: "Spas",        plural: "Spas",        icon: "🧖", color: "#5cc9ff", blurb: "Massage and wellness" },
  gym:        { label: "Gyms",        plural: "Gyms",        icon: "🏋️", color: "#7ee787", blurb: "Training and classes" },
  yoga:       { label: "Yoga studios",plural: "Yoga studios",icon: "🧘", color: "#8ce99a", blurb: "Stretch, breathe, reset" },
  clinic:     { label: "Clinics",     plural: "Clinics",     icon: "🩺", color: "#4dd4c6", blurb: "Doctors and checkups" },
  dentist:    { label: "Dentists",    plural: "Dentists",    icon: "🦷", color: "#9ad5ff", blurb: "Teeth and smiles" },
  pharmacy:   { label: "Pharmacies",  plural: "Pharmacies",  icon: "💊", color: "#6ee7b7", blurb: "Medicine, late hours" },
  grocery:    { label: "Groceries",   plural: "Groceries",   icon: "🛒", color: "#c3e88d", blurb: "Daily essentials" },
  bookstore:  { label: "Bookstores",  plural: "Bookstores",  icon: "📚", color: "#ffd166", blurb: "Books and stationery" },
  electronics:{ label: "Electronics", plural: "Electronics", icon: "🔌", color: "#7aa2ff", blurb: "Repairs and gadgets" },
  laundry:    { label: "Laundry",     plural: "Laundry",     icon: "🧺", color: "#a5d8ff", blurb: "Wash, iron, dry clean" },
  florist:    { label: "Florists",    plural: "Florists",    icon: "💐", color: "#ff8fab", blurb: "Flowers and gifts" },
  tailor:     { label: "Tailors",     plural: "Tailors",     icon: "🧵", color: "#d0bfff", blurb: "Fittings and alterations" },
  petcare:    { label: "Pet care",    plural: "Pet care",    icon: "🐾", color: "#ffb86b", blurb: "Vets, grooming, food" },
  optician:   { label: "Opticians",   plural: "Opticians",   icon: "👓", color: "#74c0fc", blurb: "Eyes and eyewear" },
  hardware:   { label: "Hardware",    plural: "Hardware",    icon: "🔧", color: "#adb5bd", blurb: "Tools and repairs" }
};

export const AREAS = [
  { label: "Indiranagar, Bengaluru", lat: 12.9784, lng: 77.6408 },
  { label: "Koramangala, Bengaluru", lat: 12.9352, lng: 77.6245 },
  { label: "HSR Layout, Bengaluru", lat: 12.9121, lng: 77.6446 },
  { label: "Jayanagar, Bengaluru", lat: 12.9250, lng: 77.5938 },
  { label: "MG Road, Bengaluru", lat: 12.9756, lng: 77.6069 },
  { label: "Whitefield, Bengaluru", lat: 12.9698, lng: 77.7500 },
  { label: "Malleshwaram, Bengaluru", lat: 13.0031, lng: 77.5649 },
  { label: "Bandra West, Mumbai", lat: 19.0596, lng: 72.8295 },
  { label: "Hauz Khas, New Delhi", lat: 28.5494, lng: 77.2001 },
  { label: "Shoreditch, London", lat: 51.5255, lng: -0.0770 },
  { label: "SoHo, New York", lat: 40.7233, lng: -74.0030 },
  { label: "Mission District, San Francisco", lat: 37.7599, lng: -122.4148 }
];

/** Curated demo places around central Bengaluru. */
export const SEED_PLACES = [
  {
    id: "p001", name: "Dyu Art Cafe", category: "cafe", rating: 4.6, reviews: 2841,
    priceLevel: 2, lat: 12.9335, lng: 77.6247, area: "Koramangala",
    address: "68, 5th Cross, Koramangala 5th Block, Bengaluru 560095",
    phone: "+91 80 4112 8890", hours: { open: 9, close: 23 }, openDays: "Mon–Sun",
    tags: ["quiet", "art", "wifi", "breakfast"], veg: true,
    about: "A rambling old house turned into a plant-filled cafe with a gallery upstairs. Known for slow filter coffee, big breakfasts and tables you can work at for hours.",
    highlights: ["Filter coffee", "All-day breakfast", "Work-friendly", "Art gallery"]
  },
  {
    id: "p002", name: "Toit Brewpub", category: "bar", rating: 4.7, reviews: 9210,
    priceLevel: 3, lat: 12.9784, lng: 77.6408, area: "Indiranagar",
    address: "298, 100 Feet Road, Indiranagar, Bengaluru 560038",
    phone: "+91 80 4118 3030", hours: { open: 12, close: 23 }, openDays: "Mon–Sun",
    tags: ["craft beer", "pizza", "lively", "groups"], veg: false,
    about: "Bengaluru's best-known brewpub, three floors of noise and wood. Tandoori chicken and the Tintin Toit wheat beer are the order of the day.",
    highlights: ["House-brewed beer", "Wood-fired pizza", "Groups", "No reservations"]
  },
  {
    id: "p003", name: "Bare Necessities Salon", category: "salon", rating: 4.5, reviews: 1120,
    priceLevel: 2, lat: 12.9352, lng: 77.6245, area: "Koramangala",
    address: "1st Block, 80 Feet Road, Koramangala, Bengaluru 560034",
    phone: "+91 98450 22110", hours: { open: 10, close: 20 }, openDays: "Tue–Sun",
    tags: ["haircut", "colour", "unisex", "appointments"], veg: null,
    about: "A calm, well-run unisex salon with senior stylists who listen. Walk-ins are fine midweek; weekends book out two days ahead.",
    highlights: ["Senior stylists", "Colour specialists", "Unisex", "Card accepted"]
  },
  {
    id: "p004", name: "Third Wave Coffee — HSR", category: "cafe", rating: 4.4, reviews: 1633,
    priceLevel: 2, lat: 12.9121, lng: 77.6446, area: "HSR Layout",
    address: "17th Cross, Sector 3, HSR Layout, Bengaluru 560102",
    phone: "+91 80 4718 2233", hours: { open: 8, close: 23 }, openDays: "Mon–Sun",
    tags: ["specialty coffee", "wifi", "laptops", "pastries"], veg: true,
    about: "Bright specialty coffee bar with single-origin pour-overs, reliable wifi and enough plugs that half the neighbourhood works from here.",
    highlights: ["Single origin", "Fast wifi", "Laptop friendly", "Cold brew"]
  },
  {
    id: "p005", name: "Green Theory", category: "restaurant", rating: 4.3, reviews: 2104,
    priceLevel: 2, lat: 12.9720, lng: 77.6415, area: "Indiranagar",
    address: "15, Convent Road, off Residency Road, Bengaluru 560025",
    phone: "+91 80 4093 3444", hours: { open: 11, close: 22 }, openDays: "Mon–Sun",
    tags: ["vegetarian", "organic", "garden", "family"], veg: true,
    about: "A leafy bungalow restaurant serving vegetarian European and Indian plates under trees. Quiet at lunch, candlelit at dinner.",
    highlights: ["All vegetarian", "Garden seating", "Organic produce", "Family friendly"]
  },
  {
    id: "p006", name: "Cult Fit Indiranagar", category: "gym", rating: 4.2, reviews: 890,
    priceLevel: 2, lat: 12.9719, lng: 77.6395, area: "Indiranagar",
    address: "12th Main, HAL 2nd Stage, Indiranagar, Bengaluru 560008",
    phone: "+91 80 4747 8888", hours: { open: 6, close: 22 }, openDays: "Mon–Sun",
    tags: ["gym", "group classes", "trainers", "day pass"], veg: null,
    about: "Compact, well-equipped floor with strength and cardio zones plus hourly group classes. Day passes available at the desk.",
    highlights: ["Day pass", "Group classes", "Personal training", "Lockers"]
  },
  {
    id: "p007", name: "Dr. Meera's Family Clinic", category: "clinic", rating: 4.8, reviews: 421,
    priceLevel: 1, lat: 12.9250, lng: 77.5938, area: "Jayanagar",
    address: "4th Block, 11th Main, Jayanagar, Bengaluru 560011",
    phone: "+91 80 2663 1100", hours: { open: 9, close: 13 }, openDays: "Mon–Sat",
    tags: ["general physician", "walk-in", "family", "insurance"], veg: null,
    about: "A single-doctor family practice that has run on the same corner for nineteen years. Morning OPD, evening by appointment.",
    highlights: ["Walk-ins 9–11", "Family practice", "Insurance accepted", "Pharmacy next door"]
  },
  {
    id: "p008", name: "Smile Studio Dental", category: "dentist", rating: 4.7, reviews: 612,
    priceLevel: 2, lat: 12.9340, lng: 77.6260, area: "Koramangala",
    address: "2nd Floor, 80 Feet Road, Koramangala 4th Block, Bengaluru 560034",
    phone: "+91 80 4123 5566", hours: { open: 10, close: 19 }, openDays: "Mon–Sat",
    tags: ["dentist", "cleaning", "braces", "appointments"], veg: null,
    about: "Gentle, quiet practice with digital X-rays on site. Emergency slots held open every afternoon.",
    highlights: ["Digital X-ray", "Emergency slots", "Braces & aligners", "Kids welcome"]
  },
  {
    id: "p009", name: "Blossom Book House", category: "bookstore", rating: 4.9, reviews: 3320,
    priceLevel: 1, lat: 12.9741, lng: 77.6099, area: "MG Road",
    address: "84, Church Street, Bengaluru 560001",
    phone: "+91 80 2558 3344", hours: { open: 10, close: 21 }, openDays: "Mon–Sun",
    tags: ["books", "second-hand", "stationery", "browsing"], veg: null,
    about: "Three floors of new and second-hand books stacked to the ceiling, with a corner for rare editions. You will lose an hour here.",
    highlights: ["Second-hand shelf", "Rare editions", "Stationery", "Open late"]
  },
  {
    id: "p010", name: "A2B Veg Restaurant", category: "restaurant", rating: 4.1, reviews: 5402,
    priceLevel: 1, lat: 12.9279, lng: 77.5839, area: "Jayanagar",
    address: "9th Block, Jayanagar, Bengaluru 560069",
    phone: "+91 80 2663 4488", hours: { open: 7, close: 22 }, openDays: "Mon–Sun",
    tags: ["south indian", "vegetarian", "breakfast", "budget"], veg: true,
    about: "No-frills South Indian institution. The rava idli and filter coffee at 8am are the reason people queue.",
    highlights: ["Rava idli", "Filter coffee", "Under ₹300 for two", "Open early"]
  },
  {
    id: "p011", name: "Nirvana Spa & Wellness", category: "spa", rating: 4.6, reviews: 738,
    priceLevel: 3, lat: 12.9740, lng: 77.6420, area: "Indiranagar",
    address: "100 Feet Road, Indiranagar, Bengaluru 560038",
    phone: "+91 80 4155 7788", hours: { open: 10, close: 21 }, openDays: "Mon–Sun",
    tags: ["massage", "ayurveda", "couples", "appointments"], veg: null,
    about: "Quiet courtyard spa doing Ayurvedic and deep-tissue massage. Book the 90-minute abhyanga and arrive early for the steam room.",
    highlights: ["Ayurvedic massage", "Steam room", "Couples room", "Advance booking"]
  },
  {
    id: "p012", name: "Paws & Claws Vet", category: "petcare", rating: 4.7, reviews: 512,
    priceLevel: 2, lat: 12.9140, lng: 77.6410, area: "HSR Layout",
    address: "27th Main, Sector 2, HSR Layout, Bengaluru 560102",
    phone: "+91 80 4093 2211", hours: { open: 9, close: 20 }, openDays: "Mon–Sun",
    tags: ["vet", "vaccination", "grooming", "emergency"], veg: null,
    about: "Neighbourhood vet with a groomer attached. Handles vaccinations, dental scaling and small emergencies until 8pm.",
    highlights: ["Vaccinations", "In-house groomer", "Emergency till 8pm", "Parking"]
  },
  {
    id: "p013", name: "Airtel Store — Koramangala", category: "electronics", rating: 3.9, reviews: 208,
    priceLevel: 2, lat: 12.9330, lng: 77.6200, area: "Koramangala",
    address: "Sony World Junction, Koramangala, Bengaluru 560034",
    phone: "+91 80 4666 1234", hours: { open: 10, close: 20 }, openDays: "Mon–Sun",
    tags: ["sim card", "repairs", "phones", "accessories"], veg: null,
    about: "Company store for SIM swaps, broadband and phone repairs. Queue moves fastest before noon.",
    highlights: ["SIM swap", "Broadband", "Phone repairs", "Accessories"]
  },
  {
    id: "p014", name: "Fresh Basket Grocery", category: "grocery", rating: 4.3, reviews: 640,
    priceLevel: 1, lat: 12.9358, lng: 77.6288, area: "Koramangala",
    address: "6th Block, Koramangala, Bengaluru 560095",
    phone: "+91 80 4111 9090", hours: { open: 7, close: 23 }, openDays: "Mon–Sun",
    tags: ["vegetables", "daily", "late night", "home delivery"], veg: null,
    about: "Corner grocery with fresh produce in the morning and free home delivery within a kilometre.",
    highlights: ["Fresh produce", "Open till 11pm", "Home delivery", "Card/UPI"]
  },
  {
    id: "p015", name: "Petal & Stem Florist", category: "florist", rating: 4.8, reviews: 190,
    priceLevel: 2, lat: 12.9760, lng: 77.6070, area: "MG Road",
    address: "Brigade Road, Bengaluru 560001",
    phone: "+91 98450 77123", hours: { open: 9, close: 21 }, openDays: "Mon–Sun",
    tags: ["flowers", "gifts", "same-day", "weddings"], veg: null,
    about: "Small shop with absurdly good taste. Same-day bouquets, and they will wrap something in ten minutes.",
    highlights: ["Same-day delivery", "Custom bouquets", "Wedding work", "Open late"]
  },
  {
    id: "p016", name: "The Humming Tree Yoga", category: "yoga", rating: 4.9, reviews: 284,
    priceLevel: 2, lat: 12.9700, lng: 77.6370, area: "Indiranagar",
    address: "12th Main, Indiranagar, Bengaluru 560008",
    phone: "+91 80 4093 7780", hours: { open: 6, close: 20 }, openDays: "Mon–Sat",
    tags: ["yoga", "beginner", "drop-in", "breathwork"], veg: true,
    about: "Sunlit first-floor studio with small classes (max 12) and teachers who correct gently. Drop-ins welcome if there is mat space.",
    highlights: ["Small classes", "Drop-in", "Beginners", "Mat hire"]
  },
  {
    id: "p017", name: "Chai Point — Whitefield", category: "cafe", rating: 4.0, reviews: 1190,
    priceLevel: 1, lat: 12.9700, lng: 77.7480, area: "Whitefield",
    address: "Phoenix Marketcity, Whitefield Road, Bengaluru 560048",
    phone: "+91 80 4747 4747", hours: { open: 7, close: 22 }, openDays: "Mon–Sun",
    tags: ["chai", "snacks", "takeaway", "budget"], veg: true,
    about: "Reliable chai counter with ginger-cardamom and a samosa that has no business being this good at 4pm.",
    highlights: ["Fresh chai", "Samosa", "Takeaway", "Under ₹200"]
  },
  {
    id: "p018", name: "Sora & Smoke", category: "restaurant", rating: 4.5, reviews: 780,
    priceLevel: 4, lat: 12.9725, lng: 77.6430, area: "Indiranagar",
    address: "12th Main, HAL 2nd Stage, Indiranagar, Bengaluru 560008",
    phone: "+91 80 4123 9988", hours: { open: 18, close: 23 }, openDays: "Tue–Sun",
    tags: ["japanese", "omakase", "date night", "reservations"], veg: false,
    about: "Twelve-seat counter doing a short Japanese menu that changes weekly. Book two weeks out; the omakase is the point.",
    highlights: ["Omakase counter", "Date night", "Reservations only", "Sake list"]
  },
  {
    id: "p019", name: "Wellness Pharmacy 24x7", category: "pharmacy", rating: 4.4, reviews: 356,
    priceLevel: 1, lat: 12.9300, lng: 77.5900, area: "Jayanagar",
    address: "4th Block, Jayanagar, Bengaluru 560011",
    phone: "+91 80 2663 2400", hours: { open: 0, close: 24 }, openDays: "Mon–Sun",
    tags: ["24 hours", "medicine", "delivery", "insurance"], veg: null,
    about: "The only counter open at 3am in this part of town. Stocks the usual, delivers within 2km for a small fee.",
    highlights: ["Open 24 hours", "Home delivery", "Insurance", "Baby care"]
  },
  {
    id: "p020", name: "Speedwash Laundry", category: "laundry", rating: 4.2, reviews: 240,
    priceLevel: 1, lat: 12.9160, lng: 77.6470, area: "HSR Layout",
    address: "Sector 1, HSR Layout, Bengaluru 560102",
    phone: "+91 80 4093 6655", hours: { open: 8, close: 21 }, openDays: "Mon–Sun",
    tags: ["wash & fold", "dry clean", "pickup", "express"], veg: null,
    about: "Same-day wash and fold if you are in before 10am, plus dry cleaning and a pickup service.",
    highlights: ["Same-day wash", "Dry cleaning", "Pickup & drop", "Per-kg pricing"]
  },
  {
    id: "p021", name: "The Bookworm Bakery", category: "bakery", rating: 4.6, reviews: 902,
    priceLevel: 2, lat: 12.9280, lng: 77.5850, area: "Jayanagar",
    address: "3rd Block, Jayanagar, Bengaluru 560011",
    phone: "+91 80 2664 1122", hours: { open: 7, close: 20 }, openDays: "Tue–Sun",
    tags: ["bread", "croissants", "cakes", "morning"], veg: true,
    about: "Sourdough, croissants and a very good cinnamon roll. Sold out by 11 on Sundays, so go early.",
    highlights: ["Sourdough", "Croissants", "Custom cakes", "Morning only"]
  },
  {
    id: "p022", name: "Cuts & Co. Barbershop", category: "salon", rating: 4.7, reviews: 380,
    priceLevel: 2, lat: 12.9760, lng: 77.6000, area: "MG Road",
    address: "Church Street, Bengaluru 560001",
    phone: "+91 98450 66123", hours: { open: 10, close: 21 }, openDays: "Mon–Sat",
    tags: ["barber", "beard", "walk-in", "men"], veg: null,
    about: "Six chairs, no appointments, hot towel at the end. Old-school barbering with a decent playlist.",
    highlights: ["Walk-in only", "Beard trim", "Hot towel", "Under ₹600"]
  },
  {
    id: "p023", name: "LensCraft Opticians", category: "optician", rating: 4.5, reviews: 176,
    priceLevel: 2, lat: 12.9344, lng: 77.6220, area: "Koramangala",
    address: "5th Block, Koramangala, Bengaluru 560095",
    phone: "+91 80 4111 7788", hours: { open: 10, close: 20 }, openDays: "Mon–Sat",
    tags: ["eye test", "glasses", "contact lenses", "repairs"], veg: null,
    about: "Free eye test with any frame purchase, and they will repair a bent hinge while you wait.",
    highlights: ["Free eye test", "Same-day lenses", "Frame repairs", "Contacts"]
  },
  {
    id: "p024", name: "Sattva Yoga & Pilates", category: "yoga", rating: 4.4, reviews: 210,
    priceLevel: 2, lat: 12.9100, lng: 77.6430, area: "HSR Layout",
    address: "Sector 2, HSR Layout, Bengaluru 560102",
    phone: "+91 80 4093 8899", hours: { open: 6, close: 21 }, openDays: "Mon–Sun",
    tags: ["pilates", "reformer", "classes", "strength"], veg: null,
    about: "Reformer pilates and vinyasa in a bright two-room studio. Intro offer: two classes for the price of one.",
    highlights: ["Reformer pilates", "Intro offer", "Small groups", "Evening classes"]
  },
  {
    id: "p025", name: "Daily Dosa Corner", category: "restaurant", rating: 4.4, reviews: 1870,
    priceLevel: 1, lat: 12.9800, lng: 77.6350, area: "Indiranagar",
    address: "CMH Road, Indiranagar, Bengaluru 560038",
    phone: "+91 80 4123 0011", hours: { open: 7, close: 15 }, openDays: "Mon–Sun",
    tags: ["dosa", "breakfast", "budget", "quick"], veg: true,
    about: "Standing-room dosa counter. Benne masala dosa, coconut chutney, out in four minutes.",
    highlights: ["Benne dosa", "Under ₹150", "Breakfast", "Quick"]
  },
  {
    id: "p026", name: "Hardware & Home Repairs", category: "hardware", rating: 4.1, reviews: 98,
    priceLevel: 1, lat: 12.9370, lng: 77.5900, area: "Jayanagar",
    address: "11th Main, Jayanagar 4th Block, Bengaluru 560011",
    phone: "+91 80 2663 9900", hours: { open: 8, close: 20 }, openDays: "Mon–Sat",
    tags: ["tools", "plumbing", "electrical", "keys"], veg: null,
    about: "Cramped, excellent hardware shop that will cut keys, sell you three screws and lend you a ladder.",
    highlights: ["Key cutting", "Plumbing bits", "Electrical", "Ladder hire"]
  },
  {
    id: "p027", name: "Stitch Tailors", category: "tailor", rating: 4.6, reviews: 142,
    priceLevel: 2, lat: 12.9380, lng: 77.6200, area: "Koramangala",
    address: "7th Block, Koramangala, Bengaluru 560095",
    phone: "+91 98450 33221", hours: { open: 10, close: 19 }, openDays: "Mon–Sat",
    tags: ["alterations", "bespoke", "blouses", "fitting"], veg: null,
    about: "Two brothers, forty years of tailoring between them. Three-day turnaround, two fittings included.",
    highlights: ["3-day turnaround", "Bespoke shirts", "Blouse fitting", "Alterations"]
  },
  {
    id: "p028", name: "The Green Bowl", category: "restaurant", rating: 4.2, reviews: 940,
    priceLevel: 2, lat: 12.9130, lng: 77.6390, area: "HSR Layout",
    address: "27th Main, HSR Layout, Bengaluru 560102",
    phone: "+91 80 4718 5522", hours: { open: 11, close: 22 }, openDays: "Mon–Sun",
    tags: ["salads", "healthy", "bowls", "vegan"], veg: true,
    about: "Salad and grain-bowl place that actually seasons its food. Fast lunch, good for takeaway.",
    highlights: ["Build your bowl", "Vegan options", "Fast lunch", "Takeaway"]
  },
  {
    id: "p029", name: "Cafe Azul", category: "cafe", rating: 4.5, reviews: 1120,
    priceLevel: 3, lat: 12.9660, lng: 77.6100, area: "MG Road",
    address: "Lavelle Road, Bengaluru 560001", phone: "+91 80 4111 3344",
    hours: { open: 8, close: 22 }, openDays: "Mon–Sun",
    tags: ["brunch", "terrace", "coffee", "date"], veg: false,
    about: "Terrace cafe under rain trees, best at 9am before the city wakes. Strong flat whites and a short brunch menu.",
    highlights: ["Terrace", "Weekend brunch", "Flat white", "Dog friendly"]
  },
  {
    id: "p031", name: "Koshy's", category: "restaurant", rating: 4.4, reviews: 4120,
    priceLevel: 2, lat: 12.9742, lng: 77.6035, area: "MG Road",
    address: "39, St Mark's Road, Bengaluru 560001", phone: "+91 80 2221 3793",
    hours: { open: 9, close: 23 }, openDays: "Mon–Sat",
    tags: ["old school", "breakfast", "mutton cutlets", "institution"], veg: false,
    about: "A Bengaluru institution since 1940: marble tables, ceiling fans, and the best mutton cutlets in the city. Go for an early breakfast.",
    highlights: ["Since 1940", "Mutton cutlets", "Breakfast", "Air-conditioned"]
  },
  {
    id: "p032", name: "Ulsoor Lake Walking Track", category: "yoga", rating: 4.6, reviews: 980,
    priceLevel: 1, lat: 12.9825, lng: 77.6200, area: "Ulsoor",
    address: "Ulsoor Lake, Bengaluru 560008", phone: "",
    hours: { open: 5, close: 20 }, openDays: "Mon–Sun",
    tags: ["walking", "outdoors", "morning", "free"], veg: null,
    about: "A 2.5 km loop around the lake with shade most of the way. Busiest at 6am and 6pm; the north gate is quieter.",
    highlights: ["2.5 km loop", "Free", "Shaded", "Open early"]
  },
  {
    id: "p033", name: "The Permit Room", category: "bar", rating: 4.5, reviews: 1540,
    priceLevel: 3, lat: 12.9735, lng: 77.6010, area: "MG Road",
    address: "1st Floor, Church Street, Bengaluru 560001", phone: "+91 80 4093 2200",
    hours: { open: 12, close: 23 }, openDays: "Mon–Sun",
    tags: ["cocktails", "south indian", "rooftop", "groups"], veg: false,
    about: "South Indian small plates and seriously good cocktails, on a terrace above Church Street. The rasam margarita is not a gimmick.",
    highlights: ["Rooftop", "Cocktails", "Small plates", "Groups"]
  },
  {
    id: "p034", name: "Richmond Town Pharmacy", category: "pharmacy", rating: 4.2, reviews: 240,
    priceLevel: 1, lat: 12.9620, lng: 77.6010, area: "Richmond Town",
    address: "Richmond Road, Bengaluru 560025", phone: "+91 80 2224 5566",
    hours: { open: 8, close: 22 }, openDays: "Mon–Sun",
    tags: ["medicine", "delivery", "insurance"], veg: null,
    about: "Neighbourhood chemist with a delivery boy who knows every lane. Accepts most insurance cards.",
    highlights: ["Home delivery", "Insurance", "Baby care"]
  },
  {
    id: "p035", name: "Frazer Town Bakehouse", category: "bakery", rating: 4.5, reviews: 620,
    priceLevel: 2, lat: 12.9990, lng: 77.6180, area: "Frazer Town",
    address: "Mosque Road, Frazer Town, Bengaluru 560005", phone: "+91 80 4123 7788",
    hours: { open: 8, close: 21 }, openDays: "Mon–Sun",
    tags: ["cakes", "puffs", "plum cake", "christmas"], veg: true,
    about: "Old-school Anglo-Indian bakery. The plum cake in December sells out by noon; the chicken puffs go all year.",
    highlights: ["Plum cake", "Chicken puffs", "Custom cakes", "Since 1978"]
  },
  {
    id: "p036", name: "Shivajinagar Fresh Market", category: "grocery", rating: 4.3, reviews: 780,
    priceLevel: 1, lat: 12.9855, lng: 77.6050, area: "Shivajinagar",
    address: "Shivajinagar Market, Bengaluru 560051", phone: "",
    hours: { open: 6, close: 21 }, openDays: "Mon–Sun",
    tags: ["market", "vegetables", "fruit", "cheap"], veg: null,
    about: "The city's loudest, best produce market. Go before 9am for the good tomatoes and bring cash.",
    highlights: ["Fresh produce", "Cheapest in town", "Cash only", "Go early"]
  },
  {
    id: "p037", name: "Vasanth Nagar Barbers", category: "salon", rating: 4.4, reviews: 310,
    priceLevel: 1, lat: 12.9920, lng: 77.5920, area: "Vasanth Nagar",
    address: "Cunningham Road, Vasanth Nagar, Bengaluru 560052", phone: "+91 98450 11223",
    hours: { open: 9, close: 20 }, openDays: "Tue–Sun",
    tags: ["barber", "shave", "quick", "cheap"], veg: null,
    about: "Four chairs, thirty years, one very good shave. Walk in, sit down, out in twenty minutes.",
    highlights: ["Walk-in", "Straight shave", "Under ₹300", "Since 1994"]
  },
  {
    id: "p038", name: "The Oberoi Spa", category: "spa", rating: 4.8, reviews: 410,
    priceLevel: 4, lat: 12.9730, lng: 77.5960, area: "MG Road",
    address: "The Oberoi, 37-39 MG Road, Bengaluru 560001", phone: "+91 80 2558 5858",
    hours: { open: 9, close: 21 }, openDays: "Mon–Sun",
    tags: ["luxury", "massage", "pool", "appointments"], veg: null,
    about: "Hotel spa with a proper hush about it — deep-tissue and Ayurvedic treatments, and a pool you can use after.",
    highlights: ["Deep tissue", "Pool access", "Advance booking", "Valet"]
  },
  {
    id: "p039", name: "Cinnamon Street", category: "restaurant", rating: 4.3, reviews: 1340,
    priceLevel: 2, lat: 12.9970, lng: 77.6110, area: "Frazer Town",
    address: "MM Road, Frazer Town, Bengaluru 560005", phone: "+91 80 4111 2277",
    hours: { open: 11, close: 23 }, openDays: "Mon–Sun",
    tags: ["biryani", "mughlai", "family", "takeaway"], veg: false,
    about: "Frazer Town biryani counter with a dining room upstairs. The mutton biryani at lunch is the reason people drive across town.",
    highlights: ["Mutton biryani", "Mughlai", "Family", "Takeaway"]
  },
  {
    id: "p040", name: "Paper & Ink Bookshop", category: "bookstore", rating: 4.7, reviews: 260,
    priceLevel: 2, lat: 12.9600, lng: 77.6080, area: "Richmond Town",
    address: "Richmond Circle, Bengaluru 560025", phone: "+91 80 2222 4455",
    hours: { open: 10, close: 20 }, openDays: "Mon–Sat",
    tags: ["independent", "second-hand", "poetry", "quiet"], veg: null,
    about: "A small independent shop with a genuinely good poetry shelf and a owner who will order anything in print.",
    highlights: ["Poetry shelf", "Special orders", "Second-hand", "Quiet"]
  },
  {
    id: "p041", name: "Fitness Republic", category: "gym", rating: 4.4, reviews: 540,
    priceLevel: 3, lat: 12.9660, lng: 77.6000, area: "Richmond Town",
    address: "Richmond Road, Bengaluru 560025", phone: "+91 80 4111 9900",
    hours: { open: 5, close: 23 }, openDays: "Mon–Sun",
    tags: ["gym", "classes", "day pass", "parking"], veg: null,
    about: "Big-box gym with free weights, a functional zone and spin classes. Day passes at the front desk.",
    highlights: ["Day pass", "Spin classes", "Free parking", "Open late"]
  },
  {
    id: "p042", name: "Dr. Fernandes Dental", category: "dentist", rating: 4.6, reviews: 290,
    priceLevel: 2, lat: 12.9980, lng: 77.6150, area: "Frazer Town",
    address: "Cooke Town Road, Frazer Town, Bengaluru 560005", phone: "+91 80 4123 6655",
    hours: { open: 9, close: 19 }, openDays: "Mon–Sat",
    tags: ["dentist", "cleaning", "kids", "gentle"], veg: null,
    about: "A two-chair practice that is unusually good with nervous patients. Evening slots on Thursdays.",
    highlights: ["Gentle", "Kids welcome", "Evening slots", "Digital X-ray"]
  },
  {
    id: "p043", name: "The Filter Coffee Club", category: "cafe", rating: 4.5, reviews: 890,
    priceLevel: 1, lat: 12.9700, lng: 77.5980, area: "MG Road",
    address: "Residency Road, Bengaluru 560025", phone: "+91 80 4093 1122",
    hours: { open: 7, close: 20 }, openDays: "Mon–Sun",
    tags: ["filter coffee", "breakfast", "quick", "budget"], veg: true,
    about: "Standing counter, brass tumblers, coffee that will keep you up until midnight. Idli-vada until 11am.",
    highlights: ["Filter coffee", "Idli-vada", "Under ₹150", "Standing counter"]
  },
  {
    id: "p044", name: "Vasanth Nagar Tailors", category: "tailor", rating: 4.5, reviews: 120,
    priceLevel: 2, lat: 12.9900, lng: 77.5900, area: "Vasanth Nagar",
    address: "Cunningham Road, Vasanth Nagar, Bengaluru 560052", phone: "+91 98450 99887",
    hours: { open: 10, close: 19 }, openDays: "Mon–Sat",
    tags: ["alterations", "suits", "blouses", "fast"], veg: null,
    about: "Two-day alterations and a proper suit-making bench. Bring a photo and they will match it.",
    highlights: ["2-day alterations", "Suit making", "Blouses", "Fair prices"]
  },
  {
    id: "p045", name: "Richmond Pet Clinic", category: "petcare", rating: 4.6, reviews: 210,
    priceLevel: 2, lat: 12.9640, lng: 77.6040, area: "Richmond Town",
    address: "Richmond Road, Bengaluru 560025", phone: "+91 80 2224 7788",
    hours: { open: 9, close: 21 }, openDays: "Mon–Sun",
    tags: ["vet", "cats", "vaccination", "grooming"], veg: null,
    about: "Cats-only practice, which means a waiting room that does not smell of anxious dogs. Vaccines and dentistry.",
    highlights: ["Cats only", "Vaccination", "Grooming", "Evening hours"]
  },
  {
    id: "p046", name: "Ulsoor Hardware & Keys", category: "hardware", rating: 4.2, reviews: 88,
    priceLevel: 1, lat: 12.9810, lng: 77.6180, area: "Ulsoor",
    address: "Ulsoor Main Road, Bengaluru 560008", phone: "+91 80 2558 1122",
    hours: { open: 8, close: 20 }, openDays: "Mon–Sat",
    tags: ["keys", "tools", "paint", "plumbing"], veg: null,
    about: "Key cutting while you wait, paint mixed to any shade, and a shelf of screws you can buy by the piece.",
    highlights: ["Key cutting", "Paint mixing", "Loose screws", "Fast"]
  },
  {
    id: "p030", name: "Wellness Dental Care", category: "dentist", rating: 4.3, reviews: 330,
    priceLevel: 2, lat: 12.9200, lng: 77.6480, area: "HSR Layout",
    address: "Sector 3, HSR Layout, Bengaluru 560102",
    phone: "+91 80 4093 4411", hours: { open: 9, close: 20 }, openDays: "Mon–Sat",
    tags: ["dentist", "root canal", "cleaning", "kids"], veg: null,
    about: "Straightforward dental clinic with evening slots for people who cannot take a morning off work.",
    highlights: ["Evening slots", "Root canal", "Cleaning", "Payment plans"]
  }
];

/** Name pools for synthetic places outside the curated areas. */
export const SYNTH_POOLS = {
  restaurant: ["Spice Route Kitchen", "The Blue Door", "Annapurna Mess", "Olive & Thyme", "Corner Table"],
  cafe: ["Bean There", "Morning Ritual", "The Reading Room Cafe", "Filter & Co.", "North Star Coffee"],
  bakery: ["Daily Crumb", "Butter & Flour", "The Pastry Shelf"],
  bar: ["The Blind Pig", "Low Lamp Bar", "Neighbourhood Taproom"],
  salon: ["Gloss Studio", "The Cutting Room", "Root & Comb"],
  spa: ["Still Point Spa", "Serenity Rooms", "The Bath House"],
  gym: ["Iron Yard", "Reps Gym", "The Strength Club"],
  yoga: ["Breath Studio", "Lotus Room Yoga", "The Mat"],
  clinic: ["City Care Clinic", "Dr. Rao's Practice", "Neighbourhood Health"],
  dentist: ["Bright Smile Dental", "Enamel Dental Studio"],
  pharmacy: ["Care Pharmacy", "MedPlus Corner", "Night & Day Chemist"],
  grocery: ["Corner Store Grocers", "Fresh Daily Mart"],
  bookstore: ["Chapter One Books", "The Second Shelf"],
  electronics: ["Gadget Fix", "Plug Point Electronics"],
  laundry: ["Wash House", "Spin & Fold"],
  florist: ["Stem & Co.", "The Flower Cart"],
  tailor: ["Needle & Thread", "The Fitting Room"],
  petcare: ["Happy Tails Vet", "Paw Patch"],
  optician: ["Clear Sight Opticians", "The Lens Room"],
  hardware: ["Toolbox Hardware", "The Fix-It Shop"]
};
