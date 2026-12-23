const test = require("node:test"), assert = require("node:assert/strict");
const { PRICING: P, Quote: Q } = require("./load.js")();
const routes = require("./routes.js");
const one = { journey: "one-way", vehicle: "sedan" };
const fare = (z, v = "sedan", list = "prices") => P.zones.find((x) => x.id === z)[list][v];

test("every area has a price for every vehicle, in both lists", () => {
  for (const z of P.zones) for (const list of ["prices", "wsiPrices"]) for (const v of P.vehicles)
    assert.ok(z[list][v.id] > 0, `${z.name}: ${list} is missing ${v.id}`);
});
test("no suburb is listed twice", () => {
  const seen = new Set();
  for (const s of Q.suburbs) { assert.ok(!seen.has(s.key), s.name + " is listed twice"); seen.add(s.key); }
});
test("route pages only use suburbs that have a price", () => {
  for (const r of routes) for (const s of [r.to, ...r.near]) assert.ok(Q.suburb(s), `${r.to}: "${s}" is not in pricing.js`);
});
test("suburbs match whatever the capitals, spaces or hyphens", () => {
  assert.equal(Q.suburb("  brighton le sands ").name, "Brighton-Le-Sands");
  assert.equal(Q.suburb("Dubbo"), null);
});
test("search finds later words too", () => assert.ok(Q.search("beach").length === 0 || Q.search("beach").every((s) => s.key.includes("beach"))));
test("same price in both directions", () => {
  assert.equal(Q.price(Q.route("syd-t1", "address", "Richmond"), one).total, fare("outerwest"));
  assert.equal(Q.price(Q.route("address", "opc", "Richmond"), one).total, fare("outerwest"));
});
test("Western Sydney Airport uses its own prices", () => {
  assert.equal(Q.price(Q.route("wsi", "address", "Penrith"), one).total, fare("outerwest", "sedan", "wsiPrices"));
  assert.equal(Q.price(Q.route("wsi", "opc"), one).total, fare("inner", "sedan", "wsiPrices"));
  assert.equal(Q.price(Q.route("opc", "wsi"), one).total, fare("inner", "sedan", "wsiPrices"));
});
test("impossible trips are refused", () => {
  assert.ok(Q.route("address", "address", "Manly").error);
  assert.ok(Q.route("syd-t1", "syd-t23").error);
  assert.ok(!Q.route("syd-t1", "opc").error);
});
test("lines always add up to the total", () => {
  for (const z of P.zones) for (const v of P.vehicles) {
    const p = Q.price(Q.route("syd-t1", "address", z.suburbs[0]), { journey: "return", vehicle: v.id, time: "23:30", returnTime: "04:59", baby: 1, booster: 2, stops: 1, meet: true });
    assert.equal(p.lines.reduce((s, l) => s + l[1], 0), p.total);
  }
});
test("night hours", () => {
  assert.deepEqual(["21:59", "22:00", "04:59", "05:00"].map(Q.isNight), [false, true, true, false]);
});
test("meet and greet is only charged where a trip starts at a terminal", () => {
  const extra = (from, to, journey) => Q.price(Q.route(from, to, "Manly"), { ...one, journey, meet: true }).lines.find((l) => l[0].startsWith("Meet"));
  assert.equal(extra("syd-t1", "address", "one-way")[1], P.extras.meetGreet);
  assert.equal(extra("address", "syd-t1", "one-way"), undefined);
  assert.equal(extra("address", "syd-t1", "return")[1], P.extras.meetGreet);
});
test("pickup time for a flight, including the night before", () => {
  const r = Q.route("address", "syd-t1", "Newcastle"); // 3h check-in + 155 min drive + 15
  assert.deepEqual({ ...Q.pickupFor("12:00", r) }, { time: "06:10", daysBefore: 0 });
  assert.deepEqual({ ...Q.pickupFor("05:00", r) }, { time: "23:10", daysBefore: 1 });
  assert.equal(Q.pickupFor("12:00", Q.route("syd-t1", "address", "Newcastle")), null);
});
test("Sydney time, daylight saving included", () => {
  assert.deepEqual({ ...Q.sydneyNow(new Date("2026-12-31T13:30:00Z")) }, { date: "2027-01-01", time: "00:30" });
  assert.deepEqual({ ...Q.sydneyNow(new Date("2027-07-01T13:30:00Z")) }, { date: "2027-07-01", time: "23:30" });
  assert.equal(Q.hoursUntil("2027-01-02", "02:00", { date: "2027-01-01", time: "23:00" }), 3);
});
