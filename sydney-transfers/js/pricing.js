/* =========================================================
   PRICES — edit this file to change what customers are quoted.
   All prices are AUD, one way, including GST.
   EVERY PRICE HERE IS A PLACEHOLDER. Put your own in.

   After changing a price, run:  node tools/build.js
   (it copies the new prices into the pages for Google).
   ========================================================= */

window.PRICING = {
  /* Places you collect from and drop to.
     zone  = the area it sits in (used for airport-to-ship trips)
     rates = which price list applies: "prices" or "wsiPrices" */
  terminals: [
    { id: "syd-t1",    name: "Sydney Airport T1 International", short: "Sydney Airport T1",    type: "airport", place: "syd", zone: "inner",     rates: "prices",    checkInHours: 3 },
    { id: "syd-t23",   name: "Sydney Airport T2/T3 Domestic",   short: "Sydney Airport T2/T3", type: "airport", place: "syd", zone: "inner",     rates: "prices",    checkInHours: 2 },
    { id: "wsi",       name: "Western Sydney Airport (WSI)",    short: "Western Sydney Airport", type: "airport", place: "wsi", zone: "southwest", rates: "wsiPrices", checkInHours: 2 },
    { id: "opc",       name: "Circular Quay, Overseas Passenger Terminal", short: "Circular Quay cruise terminal", type: "cruise", place: "opc", zone: "inner", rates: "prices" },
    { id: "white-bay", name: "White Bay Cruise Terminal",       short: "White Bay cruise terminal", type: "cruise", place: "wbct", zone: "inner", rates: "prices" },
  ],

  /* The most passengers and large bags each vehicle takes. Smallest first. */
  vehicles: [
    { id: "sedan",   name: "Sedan",        seats: 3,  bags: 3,  example: "Toyota Camry or similar",         blurb: "Solo travellers and couples." },
    { id: "suv",     name: "SUV",          seats: 4,  bags: 4,  example: "Toyota Kluger or similar",        blurb: "Small families, or a few more bags." },
    { id: "people",  name: "People mover", seats: 7,  bags: 7,  example: "Kia Carnival or similar",         blurb: "Bigger families and cruise luggage." },
    { id: "minibus", name: "Minibus",      seats: 11, bags: 11, example: "Toyota HiAce Commuter or similar", blurb: "Groups, teams and wedding parties." },
    { id: "luxury",  name: "Luxury sedan", seats: 3,  bags: 3,  example: "Mercedes-Benz E-Class or similar", blurb: "Business trips and special occasions." },
  ],

  /* Areas. Each has two price lists:
       prices    = to or from Sydney Airport and the cruise terminals
       wsiPrices = to or from Western Sydney Airport
     minutes / wsiMinutes = a typical drive, used to suggest pickup times. */
  zones: [
    { id: "inner", name: "City and inner suburbs", minutes: 30, wsiMinutes: 65,
      prices:    { sedan: 75,  suv: 90,  people: 110, minibus: 160, luxury: 140 },
      wsiPrices: { sedan: 150, suv: 175, people: 200, minibus: 270, luxury: 250 },
      suburbs: ["Sydney CBD", "The Rocks", "Circular Quay", "Barangaroo", "Darling Harbour", "Pyrmont", "Ultimo", "Haymarket", "Chippendale", "Surry Hills", "Darlinghurst", "Potts Point", "Woolloomooloo", "Kings Cross", "Paddington", "Redfern", "Waterloo", "Zetland", "Alexandria", "Rosebery", "Mascot", "Newtown", "Erskineville", "Glebe", "Annandale", "Leichhardt", "Balmain", "Rozelle", "Marrickville", "Arncliffe", "Rockdale", "Brighton-Le-Sands", "Kogarah"] },

    { id: "east", name: "Eastern suburbs, lower north shore and inner west", minutes: 40, wsiMinutes: 70,
      prices:    { sedan: 90,  suv: 105, people: 125, minibus: 180, luxury: 160 },
      wsiPrices: { sedan: 155, suv: 180, people: 205, minibus: 280, luxury: 255 },
      suburbs: ["Bondi", "Bondi Beach", "Bondi Junction", "Bronte", "Coogee", "Randwick", "Maroubra", "Double Bay", "Rose Bay", "Vaucluse", "Watsons Bay", "North Sydney", "Milsons Point", "Kirribilli", "Neutral Bay", "Cremorne", "Mosman", "Crows Nest", "St Leonards", "Lane Cove", "Willoughby", "Chatswood", "Drummoyne", "Five Dock", "Concord", "Ashfield", "Burwood", "Strathfield", "Canterbury", "Campsie", "Bankstown"] },

    { id: "shire", name: "St George and Sutherland Shire", minutes: 40, wsiMinutes: 60,
      prices:    { sedan: 95,  suv: 110, people: 130, minibus: 185, luxury: 165 },
      wsiPrices: { sedan: 135, suv: 155, people: 180, minibus: 250, luxury: 225 },
      suburbs: ["Hurstville", "Sans Souci", "Sylvania", "Miranda", "Caringbah", "Cronulla", "Kirrawee", "Sutherland", "Gymea", "Jannali", "Menai", "Engadine", "Heathcote"] },

    { id: "north", name: "Northern beaches and upper north shore", minutes: 60, wsiMinutes: 75,
      prices:    { sedan: 115, suv: 135, people: 155, minibus: 215, luxury: 195 },
      wsiPrices: { sedan: 165, suv: 190, people: 215, minibus: 290, luxury: 265 },
      suburbs: ["Manly", "Freshwater", "Brookvale", "Dee Why", "Narrabeen", "Frenchs Forest", "Belrose", "Mona Vale", "Newport", "Avalon Beach", "Palm Beach", "Gordon", "Pymble", "St Ives", "Turramurra", "Wahroonga", "Hornsby"] },

    { id: "west", name: "Parramatta, the Hills and western Sydney", minutes: 50, wsiMinutes: 45,
      prices:    { sedan: 110, suv: 130, people: 150, minibus: 210, luxury: 190 },
      wsiPrices: { sedan: 110, suv: 130, people: 150, minibus: 210, luxury: 190 },
      suburbs: ["Parramatta", "Westmead", "Harris Park", "Granville", "Auburn", "Lidcombe", "Sydney Olympic Park", "Rhodes", "Ryde", "Macquarie Park", "Epping", "Carlingford", "Castle Hill", "Baulkham Hills", "Bella Vista", "Norwest", "Kellyville", "Rouse Hill", "Seven Hills", "Blacktown", "Toongabbie", "Wentworthville", "Merrylands", "Fairfield", "Cabramatta"] },

    { id: "southwest", name: "Campbelltown, Liverpool and the south-west", minutes: 55, wsiMinutes: 35,
      prices:    { sedan: 120, suv: 140, people: 165, minibus: 230, luxury: 210 },
      wsiPrices: { sedan: 85,  suv: 100, people: 120, minibus: 175, luxury: 155 },
      suburbs: ["Liverpool", "Casula", "Moorebank", "Prestons", "Edmondson Park", "Leppington", "Austral", "Badgerys Creek", "Glenfield", "Macquarie Fields", "Ingleburn", "Minto", "Leumeah", "Campbelltown", "Gregory Hills", "Oran Park", "Narellan", "Camden", "Appin", "Picton", "Wilton"] },

    { id: "outerwest", name: "Penrith, Richmond and the Hawkesbury", minutes: 75, wsiMinutes: 40,
      prices:    { sedan: 150, suv: 175, people: 200, minibus: 270, luxury: 250 },
      wsiPrices: { sedan: 100, suv: 115, people: 140, minibus: 200, luxury: 180 },
      suburbs: ["Penrith", "St Marys", "Mount Druitt", "Emu Plains", "Glenmore Park", "Jordan Springs", "Marsden Park", "Schofields", "Riverstone", "Box Hill", "McGraths Hill", "Windsor", "Richmond", "North Richmond", "Kurrajong"] },

    { id: "mountains", name: "Blue Mountains", minutes: 115, wsiMinutes: 75,
      prices:    { sedan: 210, suv: 240, people: 270, minibus: 370, luxury: 340 },
      wsiPrices: { sedan: 160, suv: 185, people: 215, minibus: 300, luxury: 270 },
      suburbs: ["Glenbrook", "Blaxland", "Springwood", "Lawson", "Wentworth Falls", "Leura", "Katoomba", "Blackheath"] },

    { id: "coast", name: "Central Coast", minutes: 95, wsiMinutes: 100,
      prices:    { sedan: 220, suv: 250, people: 280, minibus: 380, luxury: 350 },
      wsiPrices: { sedan: 240, suv: 270, people: 300, minibus: 400, luxury: 370 },
      suburbs: ["Gosford", "Woy Woy", "Ettalong Beach", "Umina Beach", "Erina", "Terrigal", "Avoca Beach", "Tuggerah", "Wyong", "The Entrance", "Toukley"] },

    { id: "illawarra", name: "Wollongong and the Illawarra", minutes: 80, wsiMinutes: 85,
      prices:    { sedan: 210, suv: 240, people: 270, minibus: 370, luxury: 340 },
      wsiPrices: { sedan: 210, suv: 240, people: 270, minibus: 370, luxury: 340 },
      suburbs: ["Thirroul", "Bulli", "Corrimal", "Fairy Meadow", "Wollongong", "Port Kembla", "Dapto", "Shellharbour", "Kiama"] },

    { id: "hunter", name: "Newcastle and the Hunter", minutes: 155, wsiMinutes: 155,
      prices:    { sedan: 350, suv: 390, people: 430, minibus: 560, luxury: 520 },
      wsiPrices: { sedan: 360, suv: 400, people: 440, minibus: 570, luxury: 530 },
      suburbs: ["Morisset", "Swansea", "Belmont", "Charlestown", "Newcastle", "Newcastle West", "Merewether", "Hamilton", "Maitland", "Cessnock", "Pokolbin", "Raymond Terrace", "Nelson Bay"] },
  ],

  /* Added for each one-way trip */
  extras: { babySeat: 15, boosterSeat: 10, meetGreet: 20, extraStop: 15 },

  /* Pickups from 10pm until 5am cost this much more */
  nightSurcharge: { percent: 15, startHour: 22, endHour: 5 },

  /* Taken off the whole price when a return is booked together */
  returnDiscountPercent: 5,

  /* Bookings closer than this must be phoned through */
  minNoticeHours: 3,
};
