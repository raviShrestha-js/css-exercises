/* =========================================================
   PRICING SETTINGS — edit this file to change your prices.
   All prices are in AUD and include GST.
   Every price here is a PLACEHOLDER: replace with your own.
   ========================================================= */

window.PRICING = {
  currency: "AUD",

  /* Pickup / drop-off points you serve.
     "zone" = the price zone used when a trip goes between two of these points
     (e.g. Airport → Cruise terminal). */
  terminals: [
    { id: "syd-t1", name: "Sydney Airport — T1 International", type: "airport" },
    { id: "syd-t23", name: "Sydney Airport — T2/T3 Domestic", type: "airport" },
    { id: "opc", name: "Overseas Passenger Terminal (Circular Quay)", type: "cruise" },
    { id: "white-bay", name: "White Bay Cruise Terminal", type: "cruise" },
  ],
  terminalToTerminalZone: "z1",

  /* Vehicles: seats and bags are the most each vehicle can take. */
  vehicles: [
    { id: "sedan",   name: "Sedan",        icon: "🚗", seats: 3,  bags: 3,  example: "Toyota Camry or similar" },
    { id: "suv",     name: "SUV",          icon: "🚙", seats: 4,  bags: 4,  example: "Toyota Kluger or similar" },
    { id: "people",  name: "People Mover", icon: "🚐", seats: 7,  bags: 7,  example: "Kia Carnival or similar" },
    { id: "minibus", name: "Minibus",      icon: "🚌", seats: 11, bags: 11, example: "Toyota HiAce Commuter or similar" },
    { id: "luxury",  name: "Luxury Sedan", icon: "✨", seats: 3,  bags: 3,  example: "Mercedes E-Class or similar" },
  ],

  /* Price zones: one-way price for each vehicle, from airport / cruise terminal. */
  zones: [
    {
      id: "z1",
      name: "CBD & Inner City",
      prices: { sedan: 75, suv: 90, people: 110, minibus: 160, luxury: 140 },
      suburbs: [
        "Sydney CBD", "The Rocks", "Circular Quay", "Darling Harbour", "Pyrmont", "Ultimo",
        "Haymarket", "Surry Hills", "Darlinghurst", "Potts Point", "Woolloomooloo",
        "Redfern", "Newtown", "Glebe", "Alexandria", "Zetland", "Waterloo", "Mascot",
        "Rosebery", "Marrickville", "Balmain", "Rozelle", "Annandale", "Leichhardt",
        "Paddington", "Kings Cross", "Arncliffe", "Rockdale", "Kogarah",
      ],
    },
    {
      id: "z2",
      name: "Eastern, Northern & Inner West",
      prices: { sedan: 90, suv: 105, people: 125, minibus: 180, luxury: 160 },
      suburbs: [
        "Bondi", "Bondi Junction", "Coogee", "Randwick", "Maroubra", "Double Bay",
        "Rose Bay", "Vaucluse", "North Sydney", "Milsons Point", "Kirribilli", "Neutral Bay",
        "Mosman", "Cremorne", "Crows Nest", "St Leonards", "Chatswood", "Lane Cove",
        "Willoughby", "Ashfield", "Burwood", "Strathfield", "Five Dock", "Drummoyne",
        "Concord", "Hurstville", "Sans Souci", "Cronulla", "Sutherland", "Miranda",
        "Caringbah", "Bankstown", "Canterbury",
      ],
    },
    {
      id: "z3",
      name: "Western & North-West Sydney",
      prices: { sedan: 110, suv: 130, people: 150, minibus: 210, luxury: 190 },
      suburbs: [
        "Parramatta", "Westmead", "Harris Park", "Granville", "Auburn", "Lidcombe",
        "Olympic Park", "Rhodes", "Ryde", "Epping", "Macquarie Park", "Hornsby",
        "Castle Hill", "Baulkham Hills", "Bella Vista", "Norwest", "Kellyville",
        "Rouse Hill", "Blacktown", "Seven Hills", "Toongabbie", "Merrylands",
        "Fairfield", "Cabramatta", "Manly", "Dee Why", "Brookvale", "Frenchs Forest",
        "Wahroonga", "Pymble", "Turramurra",
      ],
    },
    {
      id: "z4",
      name: "South-West Sydney",
      prices: { sedan: 120, suv: 140, people: 165, minibus: 230, luxury: 210 },
      suburbs: [
        "Liverpool", "Casula", "Moorebank", "Prestons", "Edmondson Park", "Leppington",
        "Austral", "Ingleburn", "Minto", "Campbelltown", "Leumeah", "Macquarie Fields",
        "Glenfield", "Gregory Hills", "Oran Park", "Narellan", "Camden", "Menai",
        "Engadine", "Heathcote", "Mona Vale", "Newport", "Avalon", "Palm Beach",
      ],
    },
    {
      id: "z5",
      name: "Outer West, Hawkesbury & Blue Mountains",
      prices: { sedan: 150, suv: 175, people: 200, minibus: 270, luxury: 250 },
      suburbs: [
        "Penrith", "St Marys", "Mount Druitt", "Emu Plains", "Glenmore Park",
        "Jordan Springs", "Richmond", "North Richmond", "Windsor", "McGraths Hill",
        "Riverstone", "Schofields", "Box Hill", "Marsden Park", "Kurrajong",
        "Glenbrook", "Springwood", "Appin", "Picton", "Wilton",
        "Katoomba", "Leura", "Wentworth Falls", "Blackheath",
      ],
    },
    {
      id: "z6",
      name: "Central Coast & Wollongong",
      prices: { sedan: 220, suv: 250, people: 280, minibus: 380, luxury: 350 },
      suburbs: [
        "Gosford", "Terrigal", "Woy Woy", "Erina", "Tuggerah", "Wyong", "The Entrance",
        "Wollongong", "Thirroul", "Corrimal", "Fairy Meadow", "Shellharbour", "Kiama",
      ],
    },
    {
      id: "z7",
      name: "Newcastle & Hunter",
      prices: { sedan: 350, suv: 390, people: 430, minibus: 560, luxury: 520 },
      suburbs: [
        "Newcastle", "Newcastle East", "Merewether", "Charlestown", "Lake Macquarie",
        "Belmont", "Swansea", "Morisset", "Maitland", "Cessnock", "Port Stephens",
        "Nelson Bay", "Hunter Valley",
      ],
    },
  ],

  /* Extras */
  extras: {
    babySeat: 15,      // per seat (0–4 years)
    boosterSeat: 10,   // per seat (4–8 years)
    meetGreet: 20,     // driver waits inside with a name sign
    extraStop: 15,     // per extra stop on the way
  },

  /* Surcharges and discounts */
  nightSurcharge: {
    percent: 15,       // added to the fare for pickups in these hours
    startHour: 22,     // 10:00 pm
    endHour: 5,        // until 5:00 am
  },
  returnDiscountPercent: 5, // discount on the total when booking a return trip
};
