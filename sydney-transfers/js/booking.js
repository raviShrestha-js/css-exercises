/* The booking form on book.html. Prices come from js/pricing.js through js/quote.js. */
(function () {
  "use strict";
  const { $, $$, make, store, send, problem } = window.App;
  const S = window.SITE, P = window.PRICING, Q = window.Quote;
  const form = $("#booking"), el = form.elements;
  const steps = $$(".step", form), tabs = $$(".steps li");
  let step = 0, furthest = 0;

  const num = (n) => Math.max(0, parseInt(el[n].value, 10) || 0);
  const isReturn = () => el.journey.value === "return";
  const picked = () => $("input[name=vehicle]:checked", form);
  const show = (sel, on) => { $(sel).hidden = !on; };

  function route() {
    const suburb = el.pickup.value === "address" ? el.pickup_suburb.value : el.dropoff_suburb.value;
    return Q.route(el.pickup.value, el.dropoff.value, suburb);
  }
  const options = () => ({ vehicle: picked()?.dataset.id, journey: el.journey.value, time: el.pickup_time.value, returnTime: isReturn() ? el.return_time.value : "", baby: num("baby_seats"), booster: num("booster_seats"), stops: num("extra_stops"), meet: el.meet_and_greet.checked });
  const names = (r) => [r.from ? r.from.short : r.suburb || "Your address", r.to ? r.to.short : r.suburb || "your address"];

  /* ---------- keep the page in step with the answers ---------- */
  function update() {
    const r = route(), from = r.from, to = r.to, back = isReturn();
    show("#pickup-address", el.pickup.value === "address");
    show("#dropoff-address", el.dropoff.value === "address");
    show("#route-error", !!r.error);
    $("#route-error").textContent = r.error || "";
    show("#return-fields", back);

    // Ask for the right time and the right kind of travel number
    const flying = from?.type === "airport", landingShip = from?.type === "cruise";
    $("#time-label").textContent = flying ? "Landing time" : "Pickup time";
    $("#time-hint").textContent = flying ? `Use the time on your ticket. We watch the flight and wait ${S.waitAirport} minutes free after it lands.` : landingShip ? `Use the time your cruise line gives you to leave the ship. The first ${S.waitCruise} minutes of waiting are free.` : "";
    const ship = (from || to)?.type === "cruise" && !(from?.type === "airport" || to?.type === "airport");
    $("#travel-label").textContent = ship ? "Ship name" : from && to ? "Flight number or ship name" : "Flight number";
    el.flight_or_ship.placeholder = ship ? "Ovation of the Seas" : "QF12";

    // Suggest when to leave for a flight
    const leaving = to?.type === "airport";
    show("#depart-wrap", leaving);
    const s = leaving && Q.pickupFor(el.flight_departs.value, r);
    show("#suggest", !!s);
    if (s) {
      $("#suggest-text").textContent = `Allow about ${Q.drive(Q.minutes(r))} to drive and ${to.checkInHours} hours at the airport: leave at ${Q.clock(s.time)}${s.daysBefore ? " the day before" : ""}.`;
      $("#suggest-use").dataset.time = s.time;
    }

    const meet = !!from || (back && !!to);
    show("#meet-wrap", meet);
    if (!meet) el.meet_and_greet.checked = false;

    // Vehicles: price each one, and rule out any that are too small
    const fit = Q.fits(num("passengers"), num("bags")).map((v) => v.id);
    $$("input[name=vehicle]", form).forEach((i) => {
      const ok = fit.includes(i.dataset.id), fare = Q.fare(r, i.dataset.id);
      i.disabled = !ok;
      if (!ok) i.checked = false;
      $(".choice-price", i.parentNode).textContent = !ok ? "Too small for your group" : fare == null ? "We will quote" : Q.money(fare) + (back ? " each way" : "");
    });
    if (!picked() && fit.length) $(`#v-${fit[0]}`).checked = true;
    show("#too-big", !fit.length);

    summary(r);
    const keep = {};
    for (const n of ["journey", "pickup", "dropoff", "pickup_suburb", "dropoff_suburb", "pickup_date", "pickup_time", "return_date", "return_time", "passengers", "bags"]) keep[n] = el[n].value;
    store.set("draft", keep); // the trip only: never names, phone numbers or street addresses
  }

  function summary(r) {
    const o = options(), p = Q.price(r, o), [a, b] = names(r);
    $("#s-route").textContent = r.error ? "Your trip" : `${a} to ${b}`;
    const when = el.pickup_date.value ? Q.day(el.pickup_date.value) + (o.time ? ", " + Q.clock(o.time) : "") : "";
    const back = isReturn() && el.return_date.value ? "Back " + Q.day(el.return_date.value) + (o.returnTime ? ", " + Q.clock(o.returnTime) : "") : "";
    $("#s-when").textContent = [when, back].filter(Boolean).join(". ");
    $("#s-lines").replaceChildren(...(p ? p.lines : []).map(([k, v]) => make("div", {}, make("dt", { textContent: k }), make("dd", { textContent: Q.money(v) }))));
    const total = p ? Q.money(p.total) : r.suburb && !r.error ? "Quote" : "–";
    $("#s-total").textContent = $("#b-total").textContent = total;
    $("#s-note").textContent = r.error ? "Fix the trip to see a price." : !o.vehicle ? `Your group needs more than one vehicle. Call ${S.phoneDisplay} for a price.` : p ? "Tolls, airport parking and GST are included. You pay nothing until we confirm." : r.suburb ? `“${r.suburb}” is not on our price list. Send the request and we will text you a price. You can say no.` : "Add your suburb to see the price.";
    el.area.value = r.zone?.name || "Not on price list";
    el.quoted_total.value = p ? Q.money(p.total) : "Needs a quote";
    el.price_breakdown.value = p ? p.lines.map(([k, v]) => `${k}: ${Q.money(v)}`).join("; ") : "";
  }

  /* ---------- checking answers ---------- */
  function setError(input, message) {
    const id = input.id + "-err", host = input.closest(".f, .check-wrap");
    let p = document.getElementById(id);
    if (!message) { p?.remove(); input.removeAttribute("aria-invalid"); input.removeAttribute("aria-errormessage"); return; }
    if (!p) { p = make("p", { id, className: "err" }); host.append(p); }
    p.textContent = message;
    input.setAttribute("aria-invalid", "true");
    input.setAttribute("aria-errormessage", id);
  }

  function rules(n) {
    const r = route(), bad = [];
    const need = (name, message, test = (v) => v.trim()) => { const i = el[name], m = test(i.value) ? "" : message; setError(i, m); if (m) bad.push(i); };
    if (n === 0) {
      if (r.error) bad.push(el.dropoff);
      for (const side of ["pickup", "dropoff"]) {
        const on = el[side].value === "address";
        need(side + "_suburb", "Add the suburb or town.", (v) => !on || v.trim());
        need(side + "_address", "Add the street address or hotel name.", (v) => !on || v.trim());
      }
      const now = Q.sydneyNow(), d = el.pickup_date.value, t = el.pickup_time.value;
      need("pickup_date", d ? "That date has passed." : "Choose a date.", (v) => v && v >= now.date);
      need("pickup_time", t ? `That is less than ${P.minNoticeHours} hours away in Sydney. Please call ${S.phoneDisplay} so we can check for a free car.` : "Choose a time.", (v) => v && (!d || d < now.date || Q.hoursUntil(d, v) >= P.minNoticeHours));
      const rd = el.return_date.value, on = isReturn();
      need("return_date", rd ? "The return is before the first trip." : "Choose a date.", (v) => !on || (v && (!d || v >= d)));
      need("return_time", el.return_time.value ? "The return is before the first trip." : "Choose a time.", (v) => !on || (v && (!d || !t || rd !== d || v > t)));
      need("passengers", "At least one person.", () => num("passengers") > 0);
    }
    if (n === 1 && !picked()) bad.push($("#too-big"));
    if (n === 2) {
      need("name", "Add your name.");
      need("phone", "Add a mobile number with at least 8 digits, so the driver can reach you.", (v) => v.replace(/\D/g, "").length >= 8);
      need("email", "Check the email address.", (v) => /^\S+@\S+\.\S+$/.test(v.trim()));
      need("agree", "Please agree to the terms to book.", () => el.agree.checked);
    }
    return bad;
  }

  function go(n, focus = true) {
    step = n;
    furthest = Math.max(furthest, n);
    steps.forEach((s, i) => { s.hidden = i !== n; });
    tabs.forEach((t, i) => {
      t.classList.toggle("done", i < furthest && i !== n);
      t.toggleAttribute("aria-current", i === n);
      if (i === n) t.setAttribute("aria-current", "step");
      $("button", t).disabled = i > furthest;
    });
    $("#b-next").textContent = n === 2 ? "Send request" : "Continue";
    if (focus) { $("h2", steps[n]).focus({ preventScroll: true }); $(".steps").scrollIntoView({ block: "start" }); }
  }
  function forward() {
    const bad = rules(step);
    if (bad.length) { bad[0].focus(); return false; }
    if (step < 2) go(step + 1);
    return true;
  }

  /* ---------- sending ---------- */
  const reference = () => {
    const letters = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no look-alikes such as 0 and O
    return S.name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase() + "-" + [...crypto.getRandomValues(new Uint8Array(6))].map((n) => letters[n % letters.length]).join("");
  };
  function asText() {
    const r = route(), o = options(), [a, b] = names(r);
    const at = (side) => (el[side].value === "address" ? `${el[side + "_address"].value}, ${el[side + "_suburb"].value}` : Q.terminal(el[side].value).name);
    return [`Booking request ${el.reference.value}`, `${a} to ${b}`, `Pickup: ${at("pickup")}`, `Drop-off: ${at("dropoff")}`,
      `When: ${Q.day(el.pickup_date.value)}, ${Q.clock(o.time)}`, isReturn() && `Return: ${Q.day(el.return_date.value)}, ${Q.clock(o.returnTime)}`,
      el.flight_or_ship.value && `Flight or ship: ${el.flight_or_ship.value}`, isReturn() && el.return_flight_or_ship.value && `Return flight or ship: ${el.return_flight_or_ship.value}`,
      `${num("passengers")} people, ${num("bags")} large bags, ${picked().value}`,
      el.price_breakdown.value, `Price: ${el.quoted_total.value}`, `Pay: ${el.payment.value}`, `${el.name.value}, ${el.phone.value}, ${el.email.value}`, el.notes.value && `Notes: ${el.notes.value}`].filter(Boolean).join("\n");
  }
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (step < 2) { forward(); return; }
    for (const n of [0, 1, 2]) { const bad = rules(n); if (bad.length) { if (n !== step) go(n, false); bad[0].focus(); return; } }
    update();
    el.reference.value ||= reference();
    const buttons = $$("[type=submit]", document).filter((b) => b.form === form);
    buttons.forEach((b) => { b.disabled = true; });
    try {
      await send(form);
      const o = options();
      store.set("booked", { ref: el.reference.value, route: $("#s-route").textContent, date: el.pickup_date.value, time: o.time, when: `${Q.day(el.pickup_date.value)}, ${Q.clock(o.time)}`, back: isReturn() ? `${Q.day(el.return_date.value)}, ${Q.clock(o.returnTime)}` : "", vehicle: picked().value, total: el.quoted_total.value });
      store.drop("draft");
      location.href = "thank-you.html";
    } catch { problem($(".step:not([hidden])", form), asText()); }
    buttons.forEach((b) => { b.disabled = false; });
  });

  /* ---------- buttons ---------- */
  $$("[data-next]", form).forEach((b) => b.addEventListener("click", forward));
  $$("[data-back]", form).forEach((b) => b.addEventListener("click", () => go(step - 1)));
  tabs.forEach((t, i) => $("button", t).addEventListener("click", () => { if (i < step) go(i); else while (step < i && forward()); }));
  $("#swap").addEventListener("click", () => {
    for (const n of ["", "_suburb", "_address"]) { const a = el["pickup" + n], b = el["dropoff" + n]; [a.value, b.value] = [b.value, a.value]; setError(a); setError(b); }
    update();
  });
  $("#suggest-use").addEventListener("click", (e) => { el.pickup_time.value = e.currentTarget.dataset.time; setError(el.pickup_time); update(); el.pickup_time.focus(); });
  $$(".stepper", form).forEach((s) => {
    const i = $("input", s);
    $$("button", s).forEach((b) => b.addEventListener("click", () => { i.value = Math.min(+i.max, Math.max(+i.min, (parseInt(i.value, 10) || 0) + Number(b.dataset.add))); update(); }));
  });
  form.addEventListener("input", (e) => { if (e.target.getAttribute("aria-invalid")) setError(e.target); update(); });
  form.addEventListener("change", update);

  /* ---------- start: from the price finder, a link, or an unfinished booking ---------- */
  el.pickup_date.min = el.return_date.min = Q.sydneyNow().date;
  const draft = store.get("draft");
  if (draft) for (const [k, v] of Object.entries(draft)) if (el[k] && v) el[k].value = v;
  const link = Object.fromEntries(new URLSearchParams(location.search)), trip = link.terminal ? link : store.get("trip");
  if (!draft && !trip) { el.pickup.value = "syd-t1"; el.dropoff.value = "address"; }
  if (trip && Q.terminal(trip.terminal)) {
    const to = trip.dir === "to";
    el.pickup.value = to ? "address" : trip.terminal;
    el.dropoff.value = to ? trip.terminal : Q.terminal(trip.end) ? trip.end : "address";
    if (trip.suburb) el[to ? "pickup_suburb" : "dropoff_suburb"].value = trip.suburb;
    if (trip.people) { el.passengers.value = trip.people; el.bags.value = trip.people; }
  }
  store.drop("trip"); // used once, so it cannot overwrite later changes
  go(0, false);
  update();
})();
