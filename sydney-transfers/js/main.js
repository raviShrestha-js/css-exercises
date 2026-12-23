/* Runs on every page: menu, suburb search, price finder, map and sending forms. */
(function () {
  "use strict";
  const S = window.SITE, P = window.PRICING, Q = window.Quote;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const make = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  document.documentElement.classList.add("js");

  // sessionStorage can be blocked (private windows), so never rely on it.
  const store = {
    get(k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch { /* carry on without it */ } },
    drop(k) { try { sessionStorage.removeItem(k); } catch { /* nothing to do */ } },
  };

  /* ---------- your details and prices, straight from site.js and pricing.js ---------- */
  function details() {
    $$("[data-render]").forEach((n) => { n.innerHTML = window.Render[n.dataset.render](); });
    const links = { tel: "tel:" + S.phoneLink, mail: "mailto:" + S.email, whatsapp: "https://wa.me/" + S.whatsapp };
    const legal = { abn: S.abn && ` · ABN ${S.abn}`, authorisation: S.authorisation && ` · NSW booking service provider ${S.authorisation}` };
    const rules = { night: P.nightSurcharge.percent, back: P.returnDiscountPercent, notice: P.minNoticeHours };
    const fill = (attr, value) => $$(`[data-${attr}]`).forEach((n) => { n.textContent = value(n.dataset[attr]); });
    fill("site", (k) => S[k]);
    fill("legal", (k) => legal[k]);
    fill("extra", (k) => Q.money(P.extras[k]));
    fill("price", (k) => rules[k]);
    fill("from", (k) => Q.money(Q.zone(k).prices.sedan));
    fill("wsi", (k) => Q.money(Q.zone(k).wsiPrices.sedan));
    fill("year", () => new Date().getFullYear());
    $$("[data-link]").forEach((a) => { a.href = links[a.dataset.link]; });

    const box = $("#reviews");
    if (box && S.reviews.length) {
      box.hidden = false;
      $(".reviews", box).append(...S.reviews.map((r) => make("blockquote", {}, r.text, make("footer", { textContent: [r.name, r.from].filter(Boolean).join(", ") }))));
    }
  }

  function menu() {
    const b = $(".menu"), nav = $("#nav");
    if (!b) return;
    const set = (open) => { nav.classList.toggle("open", open); b.setAttribute("aria-expanded", open); b.textContent = open ? "Close" : "Menu"; };
    b.addEventListener("click", () => set(!nav.classList.contains("open")));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("open")) { set(false); b.focus(); } });
  }

  /* ---------- suburb search box ---------- */
  function combo(input) {
    const id = input.id + "-list";
    const list = make("ul", { id, className: "combo", hidden: true });
    list.setAttribute("role", "listbox");
    list.setAttribute("aria-label", "Suburbs");
    input.after(list);
    for (const [k, v] of Object.entries({ role: "combobox", "aria-autocomplete": "list", "aria-expanded": "false", "aria-controls": id })) input.setAttribute(k, v);
    let found = [], at = -1;

    const close = () => { list.hidden = true; at = -1; input.setAttribute("aria-expanded", "false"); input.removeAttribute("aria-activedescendant"); };
    const mark = (i) => {
      at = i;
      [...list.children].forEach((li, n) => li.setAttribute("aria-selected", n === at));
      if (at >= 0) { input.setAttribute("aria-activedescendant", `${id}-${at}`); list.children[at].scrollIntoView({ block: "nearest" }); }
      else input.removeAttribute("aria-activedescendant");
    };
    const choose = (s) => { input.value = s.name; close(); input.dispatchEvent(new Event("change", { bubbles: true })); };
    const open = () => {
      found = Q.search(input.value);
      if (!found.length || (found.length === 1 && found[0].key === Q.tidy(input.value))) return close();
      list.replaceChildren(...found.map((s, i) => {
        const li = make("li", { id: `${id}-${i}` }, s.name, make("small", { textContent: s.zone.name }));
        li.setAttribute("role", "option");
        li.addEventListener("pointerdown", (e) => e.preventDefault()); // keep focus in the box
        li.addEventListener("click", () => choose(s));
        return li;
      }));
      list.hidden = false;
      input.setAttribute("aria-expanded", "true");
      mark(-1);
    };
    input.addEventListener("input", open);
    input.addEventListener("blur", close);
    input.addEventListener("keydown", (e) => {
      if (list.hidden) { if (e.key === "ArrowDown") { open(); e.preventDefault(); } return; }
      if (e.key === "ArrowDown") { mark((at + 1) % found.length); e.preventDefault(); }
      else if (e.key === "ArrowUp") { mark((at - 1 + found.length) % found.length); e.preventDefault(); }
      else if (e.key === "Enter" && at >= 0) { choose(found[at]); e.preventDefault(); }
      else if (e.key === "Escape") close();
    });
  }

  /* ---------- price finder ---------- */
  function finder(form) {
    const el = form.elements, out = $(".finder-out", form), btn = $("button[type=submit]", form);
    const update = () => {
      const to = el.dir.value === "to";
      const r = Q.route(to ? "address" : el.terminal.value, to ? el.terminal.value : "address", el.suburb.value);
      btn.textContent = "See price";
      if (!r.suburb) { out.textContent = "Choose a suburb and your fixed price appears here."; return; }
      if (!r.zone) { out.textContent = `No set price for “${r.suburb}” yet. Pick a suburb from the list, or carry on and we will quote you.`; btn.textContent = "Ask for a quote"; return; }
      const v = Q.fits(Number(el.people.value), 0)[0];
      out.replaceChildren(make("strong", { textContent: Q.money(Q.fare(r, v.id)) }), ` one way in a ${v.name === "SUV" ? "SUV" : v.name.toLowerCase()}, for the whole car. The drive takes about ${Q.drive(Q.minutes(r))}.`);
      btn.textContent = "Book this trip";
    };
    form.addEventListener("input", update);
    form.addEventListener("change", update);
    form.addEventListener("submit", (e) => {
      if (!el.suburb.value.trim()) { e.preventDefault(); el.suburb.focus(); out.textContent = "Type your suburb first, for example Campbelltown."; return; }
      store.set("trip", { dir: el.dir.value, terminal: el.terminal.value, suburb: el.suburb.value, people: el.people.value });
    });
    update();
  }

  /* ---------- map ---------- */
  function map() {
    const card = $(".trip-card");
    if (!card) return;
    const show = (stop) => {
      const d = stop.dataset, z = Q.suburb(d.to).zone;
      $$(".stop").forEach((s) => s.toggleAttribute("aria-current", s === stop));
      $$(".road").forEach((r) => { r.classList.toggle("on", r.dataset.road === d.to); if (r.dataset.road === d.to) r.parentNode.append(r); });
      $("h3", card).replaceChildren(stop.textContent, make("span", { textContent: d.km + " km" }));
      $("p", card).textContent = `Usually ${d.time} from Sydney Airport.`;
      $("ul", card).replaceChildren(...P.vehicles.slice(0, 4).map((v) => make("li", {}, make("span", { textContent: `${v.name}, up to ${v.seats}` }), make("strong", { textContent: Q.money(z.prices[v.id]) }))));
      const [book, more] = $$("a", card);
      book.href = "book.html?" + new URLSearchParams({ dir: "from", terminal: "syd-t1", suburb: d.to });
      book.onclick = () => store.set("trip", { dir: "from", terminal: "syd-t1", suburb: d.to });
      more.href = stop.href;
      more.textContent = `More about ${stop.textContent}`;
    };
    $$(".stop").forEach((s) => s.addEventListener("click", (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      show(s);
    }));
    show($('.stop[data-to="Newcastle"]') || $(".stop"));
  }

  /* ---------- sending a form ----------
     Works with Netlify Forms and Formspree. Only says "sent" when the server says so. */
  async function send(form) {
    const res = await fetch(form.action, { method: "POST", headers: { Accept: "application/json, text/html", "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(new FormData(form)).toString() });
    if (!res.ok) throw new Error("Form not accepted: " + res.status);
  }

  // Shown when sending fails, so the customer can still reach you with everything they typed.
  function problem(form, text) {
    $(".problem", form)?.remove();
    const copy = make("button", { type: "button", className: "btn quiet", textContent: "Copy the details" });
    copy.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(text); copy.textContent = "Copied"; } catch { copy.textContent = "Could not copy"; }
    });
    const box = make("div", { className: "problem", tabIndex: -1 },
      make("h3", { textContent: "This has not been sent yet" }),
      make("p", { textContent: `Something stopped it reaching us. Send the same details another way, or call ${S.phoneDisplay}.` }),
      make("p", {},
        make("a", { className: "btn", href: `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(text)}`, textContent: "Send by WhatsApp" }),
        make("a", { className: "btn quiet", href: `mailto:${S.email}?subject=${encodeURIComponent("Website request")}&body=${encodeURIComponent(text)}`, textContent: "Send by email" }), copy));
    box.setAttribute("role", "alert");
    form.append(box);
    box.focus();
  }

  function contact(form) {
    const topic = new URLSearchParams(location.search).get("topic");
    const pick = form.elements.topic;
    if (topic && [...pick.options].some((o) => o.value === topic)) pick.value = topic;
    const ref = $("#c-ref-wrap");
    const toggle = () => { ref.hidden = pick.value !== "Change or cancel a booking"; };
    pick.addEventListener("change", toggle);
    toggle();
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const b = $("button[type=submit]", form), el = form.elements;
      b.disabled = true;
      try { await send(form); store.drop("booked"); location.href = "thank-you.html"; }
      catch { problem(form, [`${el.topic.value}`, el.reference.value && `Booking ${el.reference.value}`, `${el.name.value}, ${el.phone.value || el.email.value}`, el.message.value].filter(Boolean).join("\n")); }
      b.disabled = false;
    });
  }

  /* ---------- thank-you page ---------- */
  function thanks() {
    const box = $("#booked"), b = store.get("booked");
    if (!box || !b) return;
    box.hidden = false;
    $("#t-head").textContent = "We have your booking request";
    for (const k of ["ref", "route", "when", "back", "vehicle", "total"]) { const n = $(`[data-b=${k}]`, box); if (b[k]) n.textContent = b[k]; else n.parentNode.hidden = true; }
    $("#t-ics").addEventListener("click", () => {
      const esc = (s) => s.replace(/[\\;,]/g, "\\$&").replace(/\n/g, "\\n");
      const start = (b.date + "T" + b.time + "00").replace(/[-:]/g, "");
      const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Transfers//EN", "BEGIN:VEVENT", `UID:${b.ref}@transfers`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, "")}`,
        `DTSTART;TZID=Australia/Sydney:${start}`, "DURATION:PT1H", `SUMMARY:${esc("Transfer: " + b.route)}`, `DESCRIPTION:${esc(`Request ${b.ref}, waiting for confirmation. ${S.name}, ${S.phoneDisplay}`)}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
      const a = make("a", { href: URL.createObjectURL(new Blob([ics], { type: "text/calendar" })), download: b.ref + ".ics" });
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
  }

  window.App = { $, $$, make, store, send, problem };
  details();
  menu();
  $$("[data-suburb]").forEach(combo);
  $$("[data-finder]").forEach(finder);
  map();
  if ($("#contact-form")) contact($("#contact-form"));
  thanks();
})();
