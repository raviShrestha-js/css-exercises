/* =========================================================
   Quote calculator + booking form.
   Prices come from js/pricing.js. You shouldn't need to
   change this file to change prices.
   ========================================================= */

(function () {
  "use strict";

  const P = window.PRICING;
  if (!P) return;

  /* ---------- Helpers ---------- */

  const money = (n) => "$" + Math.round(n).toLocaleString("en-AU");

  const normalise = (s) => (s || "").trim().toLowerCase().replace(/\s+/g, " ");

  // Look up which zone a suburb belongs to. Returns the zone or null.
  function findZone(suburb) {
    const key = normalise(suburb);
    if (!key) return null;
    return P.zones.find((z) => z.suburbs.some((s) => normalise(s) === key)) || null;
  }

  function zoneById(id) {
    return P.zones.find((z) => z.id === id) || null;
  }

  function terminalById(id) {
    return P.terminals.find((t) => t.id === id) || null;
  }

  function isNight(timeValue) {
    if (!timeValue) return false;
    const hour = parseInt(timeValue.split(":")[0], 10);
    const { startHour, endHour } = P.nightSurcharge;
    return hour >= startHour || hour < endHour;
  }

  // Vehicles that fit the group. Bags may exceed seats a little in real life,
  // but we keep it simple: both must fit.
  function vehiclesThatFit(passengers, bags) {
    return P.vehicles.filter((v) => v.seats >= passengers && v.bags >= bags);
  }

  // All suburbs, sorted, for the type-ahead list.
  function allSuburbs() {
    return P.zones.flatMap((z) => z.suburbs).sort((a, b) => a.localeCompare(b));
  }

  function fillSuburbDatalist() {
    const list = document.getElementById("suburb-list");
    if (!list) return;
    list.innerHTML = allSuburbs().map((s) => `<option value="${s}"></option>`).join("");
  }

  function terminalOptionsHTML(includeAddress) {
    const groups = { airport: "Airport", cruise: "Cruise terminals" };
    let html = "";
    Object.entries(groups).forEach(([type, label]) => {
      html += `<optgroup label="${label}">`;
      P.terminals
        .filter((t) => t.type === type)
        .forEach((t) => (html += `<option value="${t.id}">${t.name}</option>`));
      html += "</optgroup>";
    });
    if (includeAddress) {
      html += `<option value="address">Home, hotel or other address</option>`;
    }
    return html;
  }

  // Expose a few helpers for other pages (service areas, pricing table).
  window.Quote = { findZone, zoneById, vehiclesThatFit, money, allSuburbs };

  /* =========================================================
     1. QUICK QUOTE (home page hero)
     ========================================================= */
  function initQuickQuote() {
    const form = document.getElementById("quick-quote");
    if (!form) return;

    const pickup = form.querySelector("#qq-pickup");
    const suburb = form.querySelector("#qq-suburb");
    const pax = form.querySelector("#qq-passengers");
    const out = form.querySelector("#qq-result");

    pickup.innerHTML = terminalOptionsHTML(false);

    function update() {
      const zone = findZone(suburb.value);
      const passengers = parseInt(pax.value, 10) || 1;

      if (!suburb.value.trim()) {
        out.innerHTML = "Start typing your suburb to see a price.";
        return;
      }
      if (!zone) {
        out.innerHTML =
          "We don't have a fixed price for that suburb yet. Continue to book and we'll confirm the price by SMS.";
        return;
      }
      const fits = vehiclesThatFit(passengers, 0);
      if (!fits.length) {
        out.innerHTML = "For groups this size please call us for a coach quote.";
        return;
      }
      const cheapest = Math.min(...fits.map((v) => zone.prices[v.id]));
      out.innerHTML = `One-way from <strong>${money(cheapest)}</strong> <br><small>${zone.name} · up to ${passengers} passenger${passengers > 1 ? "s" : ""}</small>`;
    }

    [pickup, suburb, pax].forEach((el) => el.addEventListener("input", update));
    update();

    // Send the customer to the full booking page with their details filled in.
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const params = new URLSearchParams({
        pickup: pickup.value,
        suburb: suburb.value.trim(),
        passengers: pax.value,
      });
      window.location.href = "book.html?" + params.toString();
    });
  }

  /* =========================================================
     2. FULL BOOKING FORM (book.html)
     ========================================================= */
  function initBookingForm() {
    const form = document.getElementById("booking-form");
    if (!form) return;

    const $ = (sel) => form.querySelector(sel);

    const el = {
      pickup: $("#pickup"),
      dropoff: $("#dropoff"),
      pickupAddressWrap: $("#pickup-address-wrap"),
      dropoffAddressWrap: $("#dropoff-address-wrap"),
      pickupSuburb: $("#pickup-suburb"),
      dropoffSuburb: $("#dropoff-suburb"),
      pickupAddress: $("#pickup-address"),
      dropoffAddress: $("#dropoff-address"),
      routeWarning: $("#route-warning"),
      date: $("#date"),
      time: $("#time"),
      flightLabel: $("#flight-label"),
      flight: $("#flight"),
      returnFields: $("#return-fields"),
      returnDate: $("#return-date"),
      returnTime: $("#return-time"),
      passengers: $("#passengers"),
      bags: $("#bags"),
      vehicleOptions: $("#vehicle-options"),
      babySeats: $("#baby-seats"),
      boosterSeats: $("#booster-seats"),
      meetGreet: $("#meet-greet"),
      meetGreetWrap: $("#meet-greet-wrap"),
      extraStops: $("#extra-stops"),
      // hidden fields sent with the form
      hVehicle: $("#h-vehicle"),
      hZone: $("#h-zone"),
      hTotal: $("#h-total"),
      hBreakdown: $("#h-breakdown"),
    };

    const summary = {
      route: document.getElementById("sum-route"),
      when: document.getElementById("sum-when"),
      vehicle: document.getElementById("sum-vehicle"),
      lines: document.getElementById("sum-lines"),
      total: document.getElementById("sum-total"),
      note: document.getElementById("sum-note"),
    };

    // Fill selects
    el.pickup.innerHTML = terminalOptionsHTML(true);
    el.dropoff.innerHTML = terminalOptionsHTML(true);
    el.dropoff.value = "address";

    // Don't allow dates in the past
    const today = new Date();
    const isoToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 10);
    el.date.min = isoToday;
    el.returnDate.min = isoToday;

    // Prefill from quick quote (?pickup=...&suburb=...&passengers=...)
    const params = new URLSearchParams(window.location.search);
    if (params.get("pickup") && terminalById(params.get("pickup"))) {
      el.pickup.value = params.get("pickup");
      el.dropoff.value = "address";
    }
    if (params.get("suburb")) el.dropoffSuburb.value = params.get("suburb");
    if (params.get("passengers")) el.passengers.value = params.get("passengers");

    let selectedVehicle = null;

    function journeyType() {
      const checked = form.querySelector('input[name="journey"]:checked');
      return checked ? checked.value : "one-way";
    }

    function num(input) {
      return Math.max(0, parseInt(input.value, 10) || 0);
    }

    // Work out the route and which suburb sets the price.
    function getRoute() {
      const pu = el.pickup.value;
      const dr = el.dropoff.value;
      const puTerminal = terminalById(pu);
      const drTerminal = terminalById(dr);

      if (puTerminal && drTerminal) {
        if (pu === dr) return { error: "Pickup and drop-off are the same place." };
        return {
          zone: zoneById(P.terminalToTerminalZone),
          from: puTerminal.name,
          to: drTerminal.name,
          puTerminal,
          drTerminal,
        };
      }
      if (!puTerminal && !drTerminal) {
        return {
          error:
            "We specialise in airport and cruise transfers, so one end of the trip needs to be the airport or a cruise terminal. For other trips, please contact us for a quote.",
        };
      }
      const suburb = puTerminal ? el.dropoffSuburb.value : el.pickupSuburb.value;
      return {
        zone: findZone(suburb),
        suburb: suburb.trim(),
        from: puTerminal ? puTerminal.name : suburb.trim() || "Your address",
        to: drTerminal ? drTerminal.name : suburb.trim() || "Your address",
        puTerminal,
        drTerminal,
      };
    }

    function updateVisibility(route) {
      const puIsAddress = el.pickup.value === "address";
      const drIsAddress = el.dropoff.value === "address";
      el.pickupAddressWrap.classList.toggle("is-hidden", !puIsAddress);
      el.dropoffAddressWrap.classList.toggle("is-hidden", !drIsAddress);
      el.pickupAddress.required = puIsAddress;
      el.pickupSuburb.required = puIsAddress;
      el.dropoffAddress.required = drIsAddress;
      el.dropoffSuburb.required = drIsAddress;

      el.routeWarning.classList.toggle("is-hidden", !route.error);
      el.routeWarning.textContent = route.error || "";

      // Flight / ship label changes with the pickup type
      const t = route.puTerminal || route.drTerminal;
      if (t && t.type === "cruise") {
        el.flightLabel.textContent = "Cruise ship name";
        el.flight.placeholder = "e.g. Ovation of the Seas";
      } else {
        el.flightLabel.textContent = "Flight number";
        el.flight.placeholder = "e.g. QF1";
      }

      // Meet & greet only makes sense when we pick up at a terminal
      const anyTerminalPickup =
        !!route.puTerminal || (journeyType() === "return" && !!route.drTerminal);
      el.meetGreetWrap.classList.toggle("is-hidden", !anyTerminalPickup);
      if (!anyTerminalPickup) el.meetGreet.checked = false;

      const isReturn = journeyType() === "return";
      el.returnFields.classList.toggle("is-hidden", !isReturn);
      el.returnDate.required = isReturn;
      el.returnTime.required = isReturn;
    }

    function renderVehicles(zone) {
      const pax = Math.max(1, num(el.passengers));
      const bags = num(el.bags);
      const fits = vehiclesThatFit(pax, bags).map((v) => v.id);

      // Keep the selection if it still fits; otherwise pick the cheapest that fits.
      if (!selectedVehicle || !fits.includes(selectedVehicle)) {
        selectedVehicle = fits[0] || null;
      }

      el.vehicleOptions.innerHTML = P.vehicles
        .map((v) => {
          const ok = fits.includes(v.id);
          const price = zone ? money(zone.prices[v.id]) : "Price TBC";
          return `
          <div class="vehicle-option">
            <input type="radio" name="vehicle_choice" id="v-${v.id}" value="${v.id}"
              ${ok ? "" : "disabled"} ${v.id === selectedVehicle ? "checked" : ""}>
            <label for="v-${v.id}">
              <span class="vehicle-option__icon" aria-hidden="true">${v.icon}</span>
              <span class="vehicle-option__name">${v.name}</span>
              <span class="vehicle-option__meta">Up to ${v.seats} passengers · ${v.bags} bags</span>
              <span class="vehicle-option__meta">${ok ? v.example : "Too small for your group"}</span>
              <span class="vehicle-option__price">${ok ? price : "—"}</span>
            </label>
          </div>`;
        })
        .join("");

      if (!fits.length) {
        el.vehicleOptions.insertAdjacentHTML(
          "beforeend",
          `<p class="alert alert--warn full">Your group is larger than our biggest vehicle. Please call us and we'll arrange a coach or two vehicles.</p>`
        );
      }
    }

    // The price calculation. Returns lines for the summary and a total.
    function calculate(route) {
      const vehicle = P.vehicles.find((v) => v.id === selectedVehicle);
      if (route.error || !vehicle) return null;
      if (!route.zone) return { tbc: true, vehicle };

      const fare = route.zone.prices[vehicle.id];
      const isReturn = journeyType() === "return";
      const legs = isReturn ? 2 : 1;
      const lines = [];

      lines.push([`${vehicle.name} fare${isReturn ? " × 2 trips" : ""}`, fare * legs]);

      const pct = P.nightSurcharge.percent / 100;
      let night = 0;
      if (isNight(el.time.value)) night += fare * pct;
      if (isReturn && isNight(el.returnTime.value)) night += fare * pct;
      if (night) lines.push([`Late night (${P.nightSurcharge.percent}%)`, night]);

      const baby = num(el.babySeats);
      const booster = num(el.boosterSeats);
      const stops = num(el.extraStops);
      if (baby) lines.push([`Baby seat × ${baby}`, baby * P.extras.babySeat * legs]);
      if (booster) lines.push([`Booster seat × ${booster}`, booster * P.extras.boosterSeat * legs]);
      if (stops) lines.push([`Extra stop × ${stops}`, stops * P.extras.extraStop * legs]);

      if (el.meetGreet.checked) {
        // Charged for each trip that starts at the airport / cruise terminal
        const mgLegs = (route.puTerminal ? 1 : 0) + (isReturn && route.drTerminal ? 1 : 0);
        if (mgLegs) lines.push([`Meet & greet${mgLegs > 1 ? " × 2" : ""}`, P.extras.meetGreet * mgLegs]);
      }

      let total = lines.reduce((sum, [, amount]) => sum + amount, 0);

      if (isReturn && P.returnDiscountPercent) {
        const discount = (total * P.returnDiscountPercent) / 100;
        lines.push([`Return discount (${P.returnDiscountPercent}%)`, -discount]);
        total -= discount;
      }

      return { lines, total: Math.round(total), vehicle };
    }

    function formatWhen() {
      if (!el.date.value) return "—";
      const d = new Date(el.date.value + "T" + (el.time.value || "00:00"));
      const opts = { weekday: "short", day: "numeric", month: "short" };
      let s = d.toLocaleDateString("en-AU", opts) + (el.time.value ? ", " + el.time.value : "");
      if (journeyType() === "return" && el.returnDate.value) {
        const r = new Date(el.returnDate.value + "T" + (el.returnTime.value || "00:00"));
        s += " · Return " + r.toLocaleDateString("en-AU", opts) + (el.returnTime.value ? ", " + el.returnTime.value : "");
      }
      return s;
    }

    function update() {
      const route = getRoute();
      updateVisibility(route);
      renderVehicles(route.zone);
      const result = calculate(route);

      summary.route.textContent = route.error ? "—" : `${route.from} → ${route.to}`;
      summary.when.textContent = formatWhen();
      summary.vehicle.textContent = result && result.vehicle ? result.vehicle.name : "—";

      if (!result) {
        summary.lines.innerHTML = "";
        summary.total.textContent = "—";
        summary.note.textContent = route.error ? "Choose a valid route to see a price." : "Choose a vehicle.";
        el.hTotal.value = "";
        el.hZone.value = "";
        el.hBreakdown.value = "";
      } else if (result.tbc) {
        summary.lines.innerHTML = "";
        summary.total.textContent = "TBC";
        summary.note.textContent = route.suburb
          ? `We don't have a fixed price for "${route.suburb}" yet. Send your booking and we'll SMS you a price to approve. Nothing is charged until you agree.`
          : "Enter your suburb to see the price.";
        el.hTotal.value = "TBC";
        el.hZone.value = "Unknown suburb";
        el.hBreakdown.value = "";
      } else {
        summary.lines.innerHTML = result.lines
          .map(([label, amount]) => `<div class="summary__row"><dt>${label}</dt><dd>${amount < 0 ? "−" : ""}${money(Math.abs(amount))}</dd></div>`)
          .join("");
        summary.total.textContent = money(result.total);
        summary.note.textContent = "Includes GST, tolls and airport parking. No surge pricing.";
        el.hTotal.value = result.total;
        el.hZone.value = route.zone.name;
        el.hBreakdown.value = result.lines.map(([l, a]) => `${l}: ${a < 0 ? "-" : ""}${money(Math.abs(a))}`).join(" | ");
      }
      el.hVehicle.value = result && result.vehicle ? result.vehicle.name : "";
    }

    form.addEventListener("input", update);
    form.addEventListener("change", (e) => {
      if (e.target.name === "vehicle_choice") selectedVehicle = e.target.value;
      update();
    });

    form.addEventListener("submit", (e) => {
      const route = getRoute();
      if (route.error) {
        e.preventDefault();
        el.routeWarning.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      if (!selectedVehicle) {
        e.preventDefault();
        el.vehicleOptions.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      // Otherwise the browser submits the form normally (Netlify Forms picks it up).
    });

    update();
  }

  /* =========================================================
     3. SERVICE AREAS + PRICE TABLE (built from pricing.js)
     ========================================================= */
  function initZoneLists() {
    const list = document.getElementById("zone-list");
    if (list) {
      list.innerHTML = P.zones
        .map((z) => {
          const from = Math.min(...Object.values(z.prices));
          return `
          <article class="card zone">
            <h3>${z.name} <span class="zone__from">from ${money(from)}</span></h3>
            <ul class="suburb-list">${z.suburbs.map((s) => `<li>${s}</li>`).join("")}</ul>
          </article>`;
        })
        .join("");
    }

    const table = document.getElementById("price-table");
    if (table) {
      const head = `<thead><tr><th>Zone</th>${P.vehicles
        .map((v) => `<th>${v.name}<br><small>${v.seats} pax</small></th>`)
        .join("")}</tr></thead>`;
      const body = `<tbody>${P.zones
        .map(
          (z) =>
            `<tr><td><strong>${z.name}</strong></td>${P.vehicles
              .map((v) => `<td>${money(z.prices[v.id])}</td>`)
              .join("")}</tr>`
        )
        .join("")}</tbody>`;
      table.innerHTML = head + body;
    }

    // Small "from $X" labels anywhere on the site: <span data-from-zone="z7"></span>
    document.querySelectorAll("[data-from-zone]").forEach((node) => {
      const z = zoneById(node.dataset.fromZone);
      if (z) node.textContent = money(Math.min(...Object.values(z.prices)));
    });
    document.querySelectorAll("[data-vehicle-from]").forEach((node) => {
      const id = node.dataset.vehicleFrom;
      const prices = P.zones.map((z) => z.prices[id]).filter(Boolean);
      if (prices.length) node.textContent = money(Math.min(...prices));
    });
    document.querySelectorAll("[data-extra]").forEach((node) => {
      const v = P.extras[node.dataset.extra];
      if (v != null) node.textContent = money(v);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    fillSuburbDatalist();
    initQuickQuote();
    initBookingForm();
    initZoneLists();
  });
})();
