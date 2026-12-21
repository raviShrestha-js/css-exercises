/* =========================================================
   SITE SETTINGS — your business details live here.
   The header, footer and contact buttons on every page are
   built from these values, so you only change them once.
   ========================================================= */

window.SITE = {
  name: "Harbourline Transfers",      // placeholder business name
  shortName: "Harbourline",
  tagline: "Airport & cruise transfers across Sydney and NSW",
  phoneDisplay: "0400 000 000",       // shown on the site
  phoneLink: "+61400000000",          // used for tap-to-call (no spaces)
  whatsapp: "61400000000",            // country code + number, no + or spaces
  email: "bookings@example.com.au",
  abn: "00 000 000 000",
  p2pAuth: "BSP-XXXXX",               // your NSW Point to Point authorisation number
  hours: "24/7, every day of the year",
  serviceArea: "Sydney, Newcastle, Central Coast, Wollongong & Blue Mountains",
};

(function () {
  "use strict";
  const S = window.SITE;

  const navLinks = [
    { href: "index.html", label: "Home" },
    { href: "airport-transfers.html", label: "Airport Transfers" },
    { href: "cruise-transfers.html", label: "Cruise Transfers" },
    { href: "fleet.html", label: "Our Fleet" },
    { href: "service-areas.html", label: "Areas & Prices" },
    { href: "faq.html", label: "FAQs" },
    { href: "contact.html", label: "Contact" },
  ];

  const currentPage = window.location.pathname.split("/").pop() || "index.html";

  function headerHTML() {
    const links = navLinks
      .map(
        (l) =>
          `<li><a href="${l.href}"${l.href === currentPage ? ' aria-current="page"' : ""}>${l.label}</a></li>`
      )
      .join("");
    return `
    <div class="topbar">
      <div class="container">
        <span>${S.hours} · ${S.serviceArea}</span>
        <span>Call <a href="tel:${S.phoneLink}">${S.phoneDisplay}</a></span>
      </div>
    </div>
    <header class="site-header">
      <div class="container">
        <a class="logo" href="index.html">
          <span class="logo__mark" aria-hidden="true">✈</span>
          <span>${S.name}</span>
        </a>
        <button class="nav-toggle" aria-label="Open menu" aria-expanded="false" aria-controls="main-nav">
          <span></span><span></span><span></span>
        </button>
        <nav class="main-nav" id="main-nav" aria-label="Main">
          <ul>
            ${links}
            <li><a class="btn btn--primary" href="book.html">Book Now</a></li>
          </ul>
        </nav>
      </div>
    </header>`;
  }

  function footerHTML() {
    const year = new Date().getFullYear();
    return `
    <footer class="site-footer">
      <div class="container">
        <div class="footer-grid">
          <div>
            <a class="logo" href="index.html">
              <span class="logo__mark" aria-hidden="true">✈</span>
              <span>${S.name}</span>
            </a>
            <p>${S.tagline}. Fixed prices, flight tracking and friendly local drivers.</p>
          </div>
          <div>
            <h4>Transfers</h4>
            <ul>
              <li><a href="airport-transfers.html">Sydney Airport</a></li>
              <li><a href="cruise-transfers.html">Cruise terminals</a></li>
              <li><a href="airport-to-newcastle.html">Airport to Newcastle</a></li>
              <li><a href="service-areas.html">All areas & prices</a></li>
            </ul>
          </div>
          <div>
            <h4>Company</h4>
            <ul>
              <li><a href="fleet.html">Our fleet</a></li>
              <li><a href="faq.html">FAQs</a></li>
              <li><a href="contact.html">Contact</a></li>
              <li><a href="terms.html">Terms & cancellations</a></li>
              <li><a href="privacy.html">Privacy policy</a></li>
            </ul>
          </div>
          <div>
            <h4>Contact</h4>
            <ul>
              <li><a href="tel:${S.phoneLink}">📞 ${S.phoneDisplay}</a></li>
              <li><a href="https://wa.me/${S.whatsapp}">💬 WhatsApp us</a></li>
              <li><a href="mailto:${S.email}">✉️ ${S.email}</a></li>
              <li>🕒 ${S.hours}</li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© ${year} ${S.name}. ABN ${S.abn}.</span>
          <span>NSW Point to Point authorisation ${S.p2pAuth}</span>
        </div>
      </div>
    </footer>
    <div class="float-actions">
      <a class="float-btn float-btn--whatsapp" href="https://wa.me/${S.whatsapp}" aria-label="Chat on WhatsApp">💬</a>
      <a class="float-btn float-btn--call" href="tel:${S.phoneLink}" aria-label="Call us">📞</a>
    </div>`;
  }

  // Fill any element like <span data-site="phoneDisplay"></span> with the setting.
  function fillSiteValues() {
    document.querySelectorAll("[data-site]").forEach((node) => {
      const key = node.dataset.site;
      if (S[key] != null) node.textContent = S[key];
    });
    document.querySelectorAll("[data-site-href]").forEach((node) => {
      const type = node.dataset.siteHref;
      if (type === "tel") node.href = "tel:" + S.phoneLink;
      if (type === "mail") node.href = "mailto:" + S.email;
      if (type === "whatsapp") node.href = "https://wa.me/" + S.whatsapp;
    });
  }

  function initNav() {
    const toggle = document.querySelector(".nav-toggle");
    const nav = document.getElementById("main-nav");
    if (!toggle || !nav) return;
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const header = document.getElementById("site-header");
    const footer = document.getElementById("site-footer");
    if (header) header.outerHTML = headerHTML();
    if (footer) footer.outerHTML = footerHTML();
    fillSiteValues();
    initNav();
  });
})();
