/* Works out prices from js/pricing.js. No page code in here,
   so it can be tested on its own:  node --test  */
(function () {
  "use strict";
  const P = window.PRICING;

  const money = (n) => (n < 0 ? "−$" : "$") + Math.abs(Math.round(n)).toLocaleString("en-AU");
  const tidy = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const terminal = (id) => P.terminals.find((t) => t.id === id) || null;
  const vehicle = (id) => P.vehicles.find((v) => v.id === id) || null;
  const zone = (id) => P.zones.find((z) => z.id === id) || null;

  const suburbs = P.zones
    .flatMap((z) => z.suburbs.map((name) => ({ name, zone: z, key: tidy(name) })))
    .sort((a, b) => a.name.localeCompare(b.name));

  const suburb = (text) => suburbs.find((s) => s.key === tidy(text)) || null;

  // Suggestions while typing: names that start with the text, then any word that does.
  function search(text, max = 7) {
    const q = tidy(text);
    if (!q) return [];
    const starts = suburbs.filter((s) => s.key.startsWith(q));
    const words = suburbs.filter((s) => !s.key.startsWith(q) && s.key.includes(" " + q));
    return [...starts, ...words].slice(0, max);
  }

  const fits = (people, bags) => P.vehicles.filter((v) => v.seats >= people && v.bags >= bags);

  function isNight(time) {
    if (!time) return false;
    const h = Number(time.split(":")[0]);
    return h >= P.nightSurcharge.startHour || h < P.nightSurcharge.endHour;
  }

  /* Where is this trip going, and which price list applies?
     from / to are a terminal id or "address". */
  function route(from, to, suburbText) {
    const a = terminal(from), b = terminal(to);
    if (!a && !b) return { error: "We only run airport and cruise trips, so one end needs to be an airport or cruise terminal." };
    if (a && b) {
      if (a.place === b.place) return { error: "Pickup and drop-off are at the same place. Please change one of them." };
      // If either end is Western Sydney Airport, use its prices for the area at the other end.
      const wsi = a.rates === "wsiPrices" ? a : b.rates === "wsiPrices" ? b : null;
      const other = wsi === a ? b : a;
      return { from: a, to: b, zone: zone(other.zone), rates: wsi ? "wsiPrices" : "prices" };
    }
    const s = suburb(suburbText);
    return { from: a, to: b, zone: s ? s.zone : null, suburb: s ? s.name : String(suburbText || "").trim(), rates: (a || b).rates };
  }

  const fare = (r, vehicleId) => (r.zone ? r.zone[r.rates][vehicleId] : null);
  const minutes = (r) => (r.zone ? (r.rates === "wsiPrices" ? r.zone.wsiMinutes : r.zone.minutes) : null);

  /* The full price. Every line is a whole dollar so the lines always add up to the total. */
  function price(r, o) {
    const base = fare(r, o.vehicle);
    if (r.error || base == null) return null;
    const back = o.journey === "return";
    const trips = back ? 2 : 1;
    const lines = [[vehicle(o.vehicle).name + (back ? ", both ways" : ", one way"), base * trips]];
    const add = (label, amount) => { if (amount) lines.push([label, Math.round(amount)]); };

    const nights = (isNight(o.time) ? 1 : 0) + (back && isNight(o.returnTime) ? 1 : 0);
    add("Late-night pickup" + (nights > 1 ? " × 2" : ""), (base * nights * P.nightSurcharge.percent) / 100);
    const each = back ? ", both ways" : "";
    add(`Baby seat × ${o.baby}${each}`, (o.baby || 0) * P.extras.babySeat * trips);
    add(`Booster seat × ${o.booster}${each}`, (o.booster || 0) * P.extras.boosterSeat * trips);
    add(`Extra stop × ${o.stops}${each}`, (o.stops || 0) * P.extras.extraStop * trips);
    if (o.meet) {
      const meets = (r.from ? 1 : 0) + (back && r.to ? 1 : 0);
      add("Meet and greet" + (meets > 1 ? " × 2" : ""), meets * P.extras.meetGreet);
    }
    let total = lines.reduce((sum, l) => sum + l[1], 0);
    if (back && P.returnDiscountPercent) {
      const off = Math.round((total * P.returnDiscountPercent) / 100);
      lines.push([`Return discount, ${P.returnDiscountPercent}%`, -off]);
      total -= off;
    }
    return { lines, total };
  }

  /* When to leave for a flight: check-in time + the drive + 15 minutes spare,
     rounded down to 5 minutes. "daysBefore" is 1 when that lands on the day before. */
  function pickupFor(flightTime, r) {
    const drive = minutes(r);
    if (!flightTime || !r.to || r.to.type !== "airport" || drive == null) return null;
    const [h, m] = flightTime.split(":").map(Number);
    let at = h * 60 + m - r.to.checkInHours * 60 - drive - 15;
    const daysBefore = at < 0 ? 1 : 0;
    at = Math.floor(((at + 1440) % 1440) / 5) * 5;
    const two = (n) => String(n).padStart(2, "0");
    return { time: two(Math.floor(at / 60)) + ":" + two(at % 60), daysBefore };
  }

  // Customers may be booking from overseas, so "today" always means today in Sydney.
  function sydneyNow(date = new Date()) {
    const p = Object.fromEntries(
      new Intl.DateTimeFormat("en-AU", { timeZone: "Australia/Sydney", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
        .formatToParts(date).map((x) => [x.type, x.value])
    );
    return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}` };
  }

  // Hours from now (in Sydney) until a pickup.
  function hoursUntil(date, time, now = sydneyNow()) {
    const t = (d, c) => Date.parse(`${d}T${c}:00Z`);
    return (t(date, time) - t(now.date, now.time)) / 36e5;
  }

  // 40 → "40 minutes", 155 → "2 hours 35 minutes"
  const drive = (min) => (min < 90 ? `${min} minutes` : `${Math.floor(min / 60)} hour${min < 120 ? "" : "s"}${min % 60 ? ` ${min % 60} minutes` : ""}`);

  const clock = (time) => {
    const [h, m] = time.split(":").map(Number);
    return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
  };
  const day = (date) =>
    new Date(date + "T00:00:00Z").toLocaleDateString("en-AU", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short", year: "numeric" });

  window.Quote = { money, tidy, terminal, vehicle, zone, suburbs, suburb, search, fits, isNight, route, fare, minutes, price, pickupFor, sydneyNow, hoursUntil, drive, clock, day };
})();
