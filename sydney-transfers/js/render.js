/* Pieces of page that are built from your prices. Used in the browser and by tools/build.js. */
(function () {
  "use strict";
  const P = window.PRICING, Q = window.Quote;
  const cheapest = (z, list) => Math.min(...Object.values(z[list]));

  const table = (list) => `
<table>
  <thead><tr><th scope="col">Area</th>${P.vehicles.map((v) => `<th scope="col">${v.name}<small>up to ${v.seats}</small></th>`).join("")}</tr></thead>
  <tbody>${P.zones.map((z) => `
    <tr><th scope="row">${z.name}</th>${P.vehicles.map((v) => `<td>${Q.money(z[list][v.id])}</td>`).join("")}</tr>`).join("")}
  </tbody>
</table>`;

  window.Render = {
    priceTable: () => table("prices"),
    wsiTable: () => table("wsiPrices"),

    suburbs: () => P.zones.map((z) => `
<section class="area" id="${z.id}">
  <h3>${z.name}</h3>
  <p>From ${Q.money(cheapest(z, "prices"))}, or ${Q.money(cheapest(z, "wsiPrices"))} from Western Sydney Airport</p>
  <ul>${z.suburbs.map((s) => `<li>${s}</li>`).join("")}</ul>
</section>`).join(""),

    vehicleChoices: () => P.vehicles.map((v, i) => `
<label class="choice" for="v-${v.id}">
  <input type="radio" name="vehicle" id="v-${v.id}" value="${v.name}" data-id="${v.id}"${i ? "" : " checked"}>
  <img src="images/vehicles/${v.id}.svg" alt="" width="200" height="80">
  <span class="choice-name">${v.name}</span>
  <span class="choice-info">${v.seats} people, ${v.bags} large bags</span>
  <span class="choice-info">${v.example}</span>
  <strong class="choice-price"></strong>
</label>`).join(""),

    fleet: () => P.vehicles.map((v) => `
<article class="vehicle">
  <img src="images/vehicles/${v.id}.svg" alt="" width="400" height="160" loading="lazy">
  <h3>${v.name}</h3>
  <p>${v.blurb}</p>
  <p class="spec">${v.seats} people, ${v.bags} large bags<br>${v.example}</p>
  <p class="from">from <strong>${Q.money(Math.min(...P.zones.flatMap((z) => [z.prices[v.id], z.wsiPrices[v.id]])))}</strong></p>
</article>`).join(""),
  };
})();
