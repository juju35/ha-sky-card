import assert from "node:assert/strict";
import { test } from "node:test";
import { DAY, HOME, mockAt, PASS_LIVE, PASS_SOON } from "../scripts/mock-states.mjs";
import { sandbox } from "../scripts/astro-sandbox.mjs";
import { load } from "./load.mjs";

const makeHass = (now, opts = { satellites: true }, extra = {}) => ({
  ...mockAt(now, opts),
  config: { ...HOME },
  language: "en",
  locale: { language: "en", time_format: "24", time_zone: "server" },
  ...extra,
});
const draw = (now, config = {}, hass = makeHass(now), Card = "SkyCard") => {
  const card = new (load(now)[Card])();
  card.setConfig(config);
  card.hass = hass;
  return card;
};
const html = (card) => card.shadowRoot.innerHTML.replace(/<style>[\s\S]*?<\/style>/g, "");
const click = (card, dataset) => card._onClick({ composedPath: () => [{ dataset }], stopPropagation() {} });
const S = sandbox(["passesOf", "mergePasses", "satName", "passAt", "passWay", "passFacing", "forecastClouds", "satelliteModel", "weatherId"]);
const plain = (o) => JSON.parse(JSON.stringify(o));
const state = (attributes, st = "2026-11-20T18:42:00+01:00") => ({ entity_id: "sensor.x", state: st, attributes });
const T = (time) => Date.parse(`2026-11-20T${time}+01:00`);

test("each integration's passes are read from the shape of its attributes", () => {
  // Satellite Tracker (N2YO): one sensor per pass, times in seconds; its radio passes are left out.
  const [n2yo] = plain(
    S.passesOf(state({ friendly_name: "International Space Station Visual Pass 0", max_elevation: 64, pass_start_unix: T("18:42:00") / 1000, pass_peak_unix: T("18:45:00") / 1000, pass_end_unix: T("18:48:00") / 1000, start_compass: "WSW", end_compass: "ENE" }, "360")),
  );
  assert.deepEqual([n2yo.name, n2yo.start, n2yo.end, n2yo.el, n2yo.from, n2yo.top, n2yo.to], ["ISS", T("18:42:00"), T("18:48:00"), 64, 247.5, null, 67.5]);
  assert.equal(S.passesOf(state({ start_unix: 1, end_unix: 2, max_elevation: 40, start_compass: "N" }, "60")).length, 0);
  // ISS Spotter: every sighting, its elevation and duration as text.
  const [spot] = plain(S.passesOf(state({ all_sightings: [{ date: "2026-11-20T18:42:00+01:00", culminate: "2026-11-20T18:45:00+01:00", set: "2026-11-20T18:48:00+01:00", duration: "6m0s", max_elevation: "64°", appear: "WSW" }] })));
  assert.deepEqual([spot.name, spot.end, spot.el, spot.from, spot.to], ["ISS", T("18:48:00"), 64, 247.5, null]);
  // See A Satellite Tonight: the next pass in full, clouds included.
  const [see] = plain(
    S.passesOf(state({ satellite: "Starlink-1234 prediction", start: "2026-11-20T18:42:00+01:00", end: "2026-11-20T18:46:00+01:00", magnitude: 1.2, rise_direction: "W", rise_azimuth: 268, rise_elevation: 12, brightest_azimuth: 200, brightest_elevation: 50, set_azimuth: 130, set_elevation: 15, cloud_cover: 30 })),
  );
  assert.deepEqual([see.name, see.from, see.top, see.to, see.clouds, see.mag], ["Starlink-1234", 268, 200, 130, 30, 1.2]);
  // Orbitarium's transits also have an `upcoming` list: not passes. Nor anything without attributes or unavailable.
  assert.equal(S.passesOf(state({ upcoming: [{ time: "2026-11-20T18:42:00+01:00", body: "Moon" }] })).length, 0);
  assert.equal(S.passesOf(undefined).length, 0);
  assert.equal(S.passesOf(state({ all_sightings: [{ date: "2026-11-20T18:42:00+01:00" }] }, "unavailable")).length, 0);
  assert.equal(S.satName("CSS (TIANHE)"), "Tiangong");
  assert.equal(S.satName("Starlink-12 +59"), "Starlink-12");
});

test("the same pass told by two integrations is shown once, each filling the other", () => {
  const { sat } = load(PASS_SOON).skyModel(makeHass(PASS_SOON), {});
  assert.equal(sat.live, false);
  assert.equal(sat.soon, true);
  assert.deepEqual([sat.pass.name, sat.pass.start, sat.pass.clouds, Math.round(sat.pass.el)], ["ISS", T("18:42:00"), 12, 64]);
  assert.deepEqual(plain(sat.next.map((p) => p.name)), ["Tiangong", "ISS", "ISS"]);
  assert.equal(sat.needsClouds, false);
});

test("where the satellite is during its pass", () => {
  const p = { name: "ISS", start: 0, peak: 180e3, end: 360e3, el: 64, el0: 10, el1: 10, from: 247.5, top: 157.5, to: 67.5 };
  assert.ok(Math.abs(S.passAt(p, 0).el - 10) < 0.5);
  assert.ok(Math.abs(S.passAt(p, 180e3).el - 64) < 0.5);
  assert.ok(Math.abs(S.passAt(p, 360e3).el - 10) < 0.5);
  // Half a minute before the top, a satellite 420 km up seen at 64° at its highest is a little above 50°.
  const near = S.passAt(p, 150e3);
  assert.ok(near.el > 48 && near.el < 57, String(near.el));
  // Facing the south-south-east, the west is on the right: it goes from right to left.
  assert.equal(S.passWay(p), -1);
  assert.equal(S.passWay({ ...p, from: 292.5, top: 22.5 }), 1);
  // Through the north, across 0°.
  assert.equal(S.passWay({ ...p, from: 315, top: 0, to: 45 }), 1);
  // No highest point told and ends facing each other: it may go either side.
  assert.equal(S.passFacing({ from: 247.5, top: null, to: 67.5 }), null);
  assert.equal(S.passFacing({ from: 270, top: null, to: 180 }), 225);
  assert.equal(S.passAt({ ...p, el: null }, 90e3).el, null);
});

test("before a pass: the tile, the folded list, someone at the telescope", () => {
  const card = draw(PASS_SOON);
  let h = html(card);
  assert.match(h, />ISS · in 22 min</);
  assert.match(h, />18:42 · 6 min</);
  assert.match(h, />Clear sky · very bright</);
  assert.match(h, /class="pass-graph"[\s\S]*>64°<[\s\S]*>WSW<[\s\S]*>SSE<[\s\S]*>ENE</);
  assert.match(h, /class="watcher"/);
  assert.match(h, /class="hs-arc"/, "the moon keeps its arc");
  assert.match(h, /Sunrise at 08:0\d/);
  assert.match(h, /data-action="toggle_passes" aria-expanded="false"/);
  assert.doesNotMatch(h, /class="passes"/);
  click(card, { action: "toggle_passes" });
  h = html(card);
  assert.equal((h.match(/class="tile pass /g) || []).length, 3);
  assert.match(h, />W → WSW · 22° · 2 min · fades into shadow</);
  assert.match(h, /<small>Sat<\/small>17:54/);
  assert.match(h, />Overcast</);
  // Folded again by a click elsewhere, and when the card leaves the page.
  card.connectedCallback();
  card._outside.tap({ composedPath: () => [] });
  assert.doesNotMatch(html(card), /class="passes"/);
});

test("during a pass: where to look in the header, the band and the tile", () => {
  const h = html(draw(PASS_LIVE));
  assert.match(h, /class="sub"[^>]*>ISS now · look S, [56]\d°</);
  assert.match(h, /class="type-icon ph-sat clickable"[^>]*data-entity="sensor.home_next_visible_pass"/);
  assert.match(h, /class="chip ph-night/, "the light of the moment stays");
  assert.match(h, /class="band-svg p-pass"/);
  assert.match(h, /corner left">ENE 18:48</);
  assert.match(h, /corner right">WSW 18:42</);
  assert.match(h, />Visible now</);
  assert.match(h, />Peak SSE 64° at 18:45</);
  assert.match(h, /class="sat-trail"/);
  assert.doesNotMatch(h, /class="hs-arc"/);
  assert.match(h, /class="body moon"/, "the moon stays in the header");
});

test("the mini card: a line from a day before, the strip following the pass", () => {
  const soon = html(draw(PASS_SOON, {}, undefined, "SkyMiniCard"));
  assert.match(soon, /class="satline[^>]*>[\s\S]*ISS at 18:42[\s\S]*SSE 64°[\s\S]*Clear sky/);
  assert.match(soon, /title="Sunset"/);
  const live = html(draw(PASS_LIVE, {}, undefined, "SkyMiniCard"));
  assert.match(live, /ISS visible until 18:48/);
  assert.match(live, />ENE<\/span><div class="strip p-night pass-strip"[\s\S]*>WSW<\/span>/);
  // More than a day ahead: nothing.
  const early = PASS_SOON - 36 * 3600e3;
  assert.doesNotMatch(html(draw(early, {}, { ...makeHass(early), states: { ...mockAt(early).states, ...mockAt(PASS_SOON, { satellites: true }).states } }, "SkyMiniCard")), /class="satline/);
});

test("without passes, or with show_satellites: false, the card is what it was", () => {
  const bare = html(draw(DAY, {}, makeHass(DAY, {})));
  assert.doesNotMatch(bare, /t-sat|toggle_passes|watcher/);
  const id = (h) => h.replace(/-h\d+/g, "");
  assert.equal(id(html(draw(PASS_LIVE, { show_satellites: false }))), id(html(draw(PASS_LIVE, {}, makeHass(PASS_LIVE, {})))));
  // `satellites` names the sensors, with no need of the registry.
  const hass = makeHass(PASS_SOON);
  hass.entities = undefined;
  assert.doesNotMatch(html(draw(PASS_SOON, {}, hass)), /t-sat/);
  assert.match(html(draw(PASS_SOON, { satellites: ["sensor.home_next_visible_pass"] }, hass)), /ISS · in 22 min/);
  assert.throws(() => draw(PASS_SOON, { satellites: "sensor.x" }), /satellites must be a list/);
});

test("a pass told in part shows what is known", () => {
  const hass = makeHass(PASS_LIVE, {});
  hass.states["sensor.iss"] = { entity_id: "sensor.iss", state: "2026-11-20T18:42:00+01:00", attributes: { all_sightings: [{ date: "2026-11-20T18:42:00+01:00", set: "2026-11-20T18:48:00+01:00", appear: "WSW" }] } };
  const h = html(draw(PASS_LIVE, { satellites: ["sensor.iss"] }, hass));
  assert.match(h, /class="sub"[^>]*>ISS · Visible now</);
  assert.doesNotMatch(h, /NaN|undefined|null/);
  assert.doesNotMatch(html(draw(PASS_LIVE, { satellites: ["sensor.iss"] }, hass, "SkyMiniCard")), /NaN|undefined|null/);
});

test("the clouds come from the weather forecast when the integration tells none", async () => {
  const at = T("18:42:00");
  assert.equal(S.forecastClouds([{ datetime: "2026-11-20T18:00:00+01:00", cloud_coverage: 70 }, { datetime: "2026-11-20T19:00:00+01:00", cloud_coverage: 10 }], at), 10);
  assert.equal(S.forecastClouds([{ datetime: "2026-11-20T19:00:00+01:00", condition: "rainy" }], at), 90);
  assert.equal(S.forecastClouds([{ datetime: "2026-11-21T19:00:00+01:00", cloud_coverage: 10 }], at), null);
  assert.equal(S.forecastClouds(null, at), null);
  const hass = makeHass(PASS_SOON);
  delete hass.states["sensor.home_passes_next_24_hours"];
  hass.states["weather.daily_only"] = { entity_id: "weather.daily_only", state: "sunny", attributes: { supported_features: 1 } };
  hass.states["weather.home"] = { entity_id: "weather.home", state: "sunny", attributes: { supported_features: 3 } };
  const asked = [];
  let send;
  let off = 0;
  hass.connection = {
    subscribeMessage: (cb, msg) => {
      asked.push(msg);
      send = cb;
      return Promise.resolve(() => off++);
    },
  };
  const card = draw(PASS_SOON, {}, hass);
  assert.equal(asked.length, 0, "nothing asked for before the card is on the page");
  card.connectedCallback();
  assert.deepEqual(plain(asked), [{ type: "weather/subscribe_forecast", forecast_type: "hourly", entity_id: "weather.home" }]);
  assert.doesNotMatch(html(card), /Clear sky/);
  send({ forecast: [{ datetime: "2026-11-20T19:00:00+01:00", cloud_coverage: 10 }] });
  assert.match(html(card), /Clear sky/);
  assert.equal(asked.length, 1, "asked for once");
  card.disconnectedCallback();
  await new Promise((r) => setTimeout(r, 0));
  assert.equal(off, 1);
});

test("a pass cut by the Earth's shadow at its highest keeps its way and its elevation", () => {
  const p = { name: "ISS", start: 0, end: 180e3, el: 64 };
  const out = { ...p, peak: 0, el0: 64, el1: 10, from: 157.5, top: 157.5, to: 67.5 };
  assert.equal(S.passWay(out), -1);
  assert.ok(S.passAt(out, 0).el > 63);
  assert.ok(Math.abs(S.passAt(out, 180e3).el - 10) < 0.5);
  const into = { ...p, peak: 180e3, el0: 10, el1: 64, from: 247.5, top: 157.5, to: 157.5 };
  assert.equal(S.passWay(into), -1);
  assert.ok(Math.abs(S.passAt(into, 0).el - 10) < 0.5);
  assert.ok(S.passAt(into, 180e3).el > 63);
});

test("two satellites at once: the space station before a faint one", () => {
  const states = {
    "sensor.a": { ...state({ satellite: "Starlink-9", start: "2026-11-20T18:40:00+01:00", end: "2026-11-20T18:47:00+01:00", rise_direction: "N", set_direction: "E", magnitude: 2.9 }), entity_id: "sensor.a" },
    "sensor.b": { ...state({ satellite: "SPACE STATION", norad_id: 25544, visible_start: "2026-11-20T18:42:00+01:00", visible_end: "2026-11-20T18:48:00+01:00", max_elevation: 64 }), entity_id: "sensor.b" },
  };
  const at = (time) => S.satelliteModel({ states }, { satellites: Object.keys(states) }, T(time), null);
  assert.equal(at("18:41:00").pass.name, "Starlink-9");
  assert.equal(at("18:44:00").pass.name, "ISS");
  assert.equal(at("18:44:00").next.length, 0);
});

test("names: N2YO's own for the space station, the catalogue number first", () => {
  assert.equal(S.satName("SPACE STATION"), "ISS");
  assert.equal(S.satName("Tiangong space station"), "Tiangong");
  assert.equal(S.satName("Whatever", 48274), "Tiangong");
});

test("no highest point's direction or time: said to be visible, without a wrong place to look", () => {
  const hass = makeHass(PASS_LIVE, {});
  hass.states["sensor.p"] = { entity_id: "sensor.p", state: "360", attributes: { friendly_name: "SPACE STATION Visual Pass 0", max_elevation: 64, pass_start_unix: T("18:42:00") / 1000, pass_end_unix: T("18:48:00") / 1000, start_compass: "WSW", end_compass: "ENE" } };
  const h = html(draw(PASS_LIVE, { satellites: ["sensor.p"] }, hass));
  assert.match(h, /class="sub"[^>]*>ISS · Visible now</);
  assert.match(h, /<div class="s">64°<\/div>/);
});

test("the integrations' live sensors do not redraw the card", () => {
  const hass = makeHass(PASS_SOON);
  hass.entities["sensor.iss_elevation"] = { entity_id: "sensor.iss_elevation", platform: "iss_tracker" };
  hass.states["sensor.iss_elevation"] = { entity_id: "sensor.iss_elevation", state: "-12", attributes: { azimuth: 12 } };
  const card = draw(PASS_SOON, {}, hass);
  let n = 0;
  card._update = () => n++;
  card.hass = { ...hass, states: { ...hass.states, "sensor.iss_elevation": { entity_id: "sensor.iss_elevation", state: "-11", attributes: { azimuth: 13 } } } };
  assert.equal(n, 0);
  card.hass = { ...hass, states: { ...hass.states, "sensor.home_next_visible_pass": { ...hass.states["sensor.home_next_visible_pass"] } } };
  assert.equal(n, 1);
});
