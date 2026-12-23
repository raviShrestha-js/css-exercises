/* =========================================================
   YOUR BUSINESS DETAILS — change them once, here.
   Then run:  node tools/build.js   to update every page.

   Anything left as "" is simply not shown on the site.
   ========================================================= */

window.SITE = {
  name: "Harbourline Transfers",          // PLACEHOLDER business name

  // PLACEHOLDER contact details. This number is reserved for fiction, so nobody gets your calls.
  phoneDisplay: "0491 570 006",
  phoneLink: "+61491570006",              // tap-to-call: +61, then the number without the first 0
  whatsapp: "61491570006",                // the same, without the +
  email: "bookings@example.com.au",
  hours: "24 hours, 7 days",

  // Fill these in before launch
  url: "",                                // e.g. "https://www.yourname.com.au" (turns on Google sitemap and sharing links)
  abn: "",                                // e.g. "12 345 678 901"
  authorisation: "",                      // your NSW Point to Point booking service provider number

  // Your promises. They appear all over the site, so make sure they are true.
  waitAirport: 45,                        // free waiting minutes after landing
  waitCruise: 60,                         // free waiting minutes at the ship
  cancelHours: 24,                        // free cancellation up to this many hours before pickup
  waitRate: "$1.50 a minute",             // waiting beyond the free time
  lateCancelPercent: 50,                  // charge for cancelling later than that

  // Real customer reviews only. The section stays hidden until you add some, e.g.
  // { text: "Driver was waiting when we landed.", name: "Priya S.", from: "Google review, March 2027" },
  reviews: [],
};
