// ---------------------------------------------------------------------------
// Satellite passes: the next visible passes of the ISS and other satellites
// ---------------------------------------------------------------------------
import { DAY_MS } from "./astronomy.js";
import { clamp, num, parseTime, valid } from "./helpers.js";

// Integrations whose sensors list visible passes. Their attributes are told apart by their shape (see passesOf), so a
// sensor given by hand (`satellites` option) needs no registry.
export const SAT_PLATFORMS = ["iss_tracker", "see_a_satellite", "orbitarium", "satellitetracker", "iss_spotter"];
export const COMPASS = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
export const HOUR_MS = 3600e3;
// A pass whose end is not told is taken as this long, and one whose first elevation is not told starts this high.
export const PASS_MS = 4 * 60e3;
export const PASS_EL = 10;

export const _satRegistry = new WeakMap();
export const satelliteIds = (hass, config) => {
  if (config?.show_satellites === false) return [];
  if (Array.isArray(config?.satellites)) return config.satellites;
  const reg = hass.entities;
  if (!reg || typeof reg !== "object") return [];
  if (!_satRegistry.has(reg)) {
    const ids = Object.values(reg).filter((e) => SAT_PLATFORMS.includes(e?.platform) && e.entity_id?.startsWith("sensor."));
    _satRegistry.set(
      reg,
      ids.map((e) => e.entity_id),
    );
  }
  return _satRegistry.get(reg);
};

export const norm180 = (deg) => ((((deg + 180) % 360) + 360) % 360) - 180;
// An azimuth from degrees, else from a 16-point compass direction; null when neither is known.
export const azimuthOf = (deg, compass) => {
  const n = num(deg);
  if (n !== null) return n;
  const i = COMPASS.indexOf(String(compass ?? "").toUpperCase());
  return i < 0 ? null : i * 22.5;
};
// "ISS (ZARYA)", "SPACE STATION" (N2YO) → "ISS"; "CSS (TIANHE)" → "Tiangong"; else the name as it is. The catalogue
// number, when told, settles it.
export const satName = (raw, norad) => {
  const name = String(raw ?? "").trim();
  if (Number(norad) === 25544) return "ISS";
  if (Number(norad) === 48274 || /\bcss\b|tianhe|tiangong|chinese space station/i.test(name)) return "Tiangong";
  if (/\biss\b|zarya|space station/i.test(name)) return "ISS";
  return name.replace(/( prediction)?( \+\d+)?$/, "");
};
export const unixMs = (v) => (num(v) === null ? null : num(v) * 1000);
// "6m30s" → milliseconds.
export const durationMs = (v) => {
  const m = /^(\d+)m(\d+)s$/.exec(String(v ?? ""));
  return m ? (Number(m[1]) * 60 + Number(m[2])) * 1000 : null;
};

const pass = (entity, name, p, norad) => ({ entity, name: satName(name, norad), end: null, peak: null, el: null, el0: null, el1: null, from: null, top: null, to: null, mag: null, clouds: null, shadow: false, ...p });

// The attributes that tell passes. The integrations' other sensors (a live position, a count) change every few seconds:
// the cards leave them out, not to be redrawn for nothing.
export const PASS_ATTRS = ["upcoming", "rise_direction", "passes", "visible_start", "upcoming_visible", "pass_start_unix", "all_sightings"];
export const passIds = (hass, config) => satelliteIds(hass, config).filter((id) => PASS_ATTRS.some((k) => k in (hass.states?.[id]?.attributes || {})));

// The passes a sensor tells, whatever the integration.
export function passesOf(state) {
  const a = state?.attributes;
  if (!a || !valid(state)) return [];
  const id = state.entity_id;
  const list = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === "object") : []);
  const out = [];
  // ISS Tracker: `upcoming`, the visible passes with their start, peak and end.
  for (const x of list(a.upcoming)) {
    if (!("start_direction" in x)) continue;
    out.push(
      pass(id, "ISS", {
        start: parseTime(x.start),
        end: parseTime(x.end),
        peak: parseTime(x.peak),
        el: num(x.peak_elevation),
        el0: num(x.start_elevation),
        el1: num(x.end_elevation),
        from: azimuthOf(x.start_azimuth, x.start_direction),
        top: azimuthOf(x.peak_azimuth, x.peak_direction),
        to: azimuthOf(x.end_azimuth, x.end_direction),
        mag: num(x.magnitude),
        shadow: x.disappears_into_shadow === true,
      }),
    );
  }
  // See A Satellite Tonight: the next pass in full, then the list of the next 24 hours (start, magnitude, clouds).
  if ("rise_direction" in a) {
    out.push(
      pass(id, a.satellite, {
        start: parseTime(a.start),
        end: parseTime(a.end),
        peak: parseTime(a.brightest_time),
        el: num(a.brightest_elevation),
        el0: num(a.rise_elevation),
        el1: num(a.set_elevation),
        from: azimuthOf(a.rise_azimuth, a.rise_direction),
        top: azimuthOf(a.brightest_azimuth, a.brightest_direction),
        to: azimuthOf(a.set_azimuth, a.set_direction),
        mag: num(a.magnitude),
        clouds: num(a.cloud_cover),
      }, a.norad_id),
    );
  }
  for (const x of list(a.passes)) {
    if ("satellite" in x && "cloud_cover" in x) out.push(pass(id, x.satellite, { start: parseTime(x.start), from: azimuthOf(null, x.direction), mag: num(x.magnitude), clouds: num(x.cloud_cover) }));
  }
  // Orbitarium: the next visible pass in full, then the following ones.
  if ("visible_start" in a) {
    out.push(
      pass(id, a.satellite, {
        start: parseTime(a.visible_start),
        end: parseTime(a.visible_end),
        peak: parseTime(a.max_time),
        el: num(a.max_elevation),
        from: azimuthOf(null, a.start_direction),
        top: azimuthOf(null, a.max_direction),
        to: azimuthOf(null, a.end_direction),
      }, a.norad_id),
    );
  }
  for (const x of list(a.upcoming_visible)) out.push(pass(id, a.satellite, { start: parseTime(x.start), el: num(x.max_elevation), from: azimuthOf(null, x.from), to: azimuthOf(null, x.to) }, a.norad_id));
  // Satellite Tracker (N2YO): one sensor per visual pass, named after the satellite.
  if ("pass_start_unix" in a) {
    out.push(
      pass(id, String(a.friendly_name ?? "").replace(/ Visual Pass \d+$/, ""), {
        start: unixMs(a.pass_start_unix),
        end: unixMs(a.pass_end_unix),
        peak: unixMs(a.pass_peak_unix),
        el: num(a.max_elevation),
        from: azimuthOf(null, a.start_compass),
        to: azimuthOf(null, a.end_compass),
      }),
    );
  }
  // ISS Spotter: every sighting, with where it appears only.
  for (const x of list(a.all_sightings)) {
    const start = parseTime(x.date);
    const ms = durationMs(x.duration);
    out.push(pass(id, "ISS", { start, end: parseTime(x.set) ?? (ms && start !== null ? start + ms : null), peak: parseTime(x.culminate), el: num(x.max_elevation), from: azimuthOf(null, x.appear) }));
  }
  return out.filter((p) => p.start !== null && p.name);
}

// The passes of every sensor, sorted; the same pass told twice (two sensors, two integrations) is merged, each one
// filling what the other leaves out.
export function mergePasses(all) {
  const out = [];
  for (const p of [...all].sort((x, y) => x.start - y.start)) {
    const same = out.find((q) => q.name === p.name && Math.abs(q.start - p.start) < 5 * 60e3);
    if (!same) out.push({ ...p });
    else for (const [k, v] of Object.entries(p)) if (same[k] === null || same[k] === false) same[k] = v;
  }
  return out;
}

// Which way the pass goes for someone facing its highest point: 1 from left to right, −1 from right to left.
export const passWay = (p) => {
  // A pass coming out of the Earth's shadow, or fading into it, at its highest has one side only: the other end tells.
  const ends = [p.from, p.top, p.to].filter((az) => az !== null);
  const turn = ends.slice(1).map((az, i) => norm180(az - ends[i])).find((d) => Math.abs(d) > 1);
  return turn < 0 ? -1 : 1;
};
// Where one faces to see it whole: its highest point, else halfway between its ends (null when they are opposite:
// it may go either side).
export const passFacing = (p) => {
  if (p.top !== null) return p.top;
  if (p.from === null || p.to === null) return null;
  const turn = norm180(p.to - p.from);
  return Math.abs(turn) > 150 ? null : p.from + turn / 2;
};

// Where the satellite is at `t`: { k (0–1 of the pass), el, off (degrees from the highest point, along its way) }.
// Seen from the ground it flies over a straight line at constant speed: the elevations at its ends and at its highest
// point give the distances to the point it flies over, on a round Earth, so the ones in between follow (an estimate,
// within a few degrees).
export const EARTH_KM = 6371;
export const orbitRatio = (name) => EARTH_KM / (EARTH_KM + (name === "ISS" ? 420 : name === "Tiangong" ? 390 : 520));
export function passAt(p, t) {
  const k = clamp((t - p.start) / (p.end - p.start), 0, 1);
  if (p.el === null) return { k, el: null, off: (k - 0.5) * 170 };
  const rad = Math.PI / 180;
  const ratio = orbitRatio(p.name);
  // The angle at the Earth's centre between home and the point under a satellite seen at this elevation.
  const under = (el) => Math.acos(ratio * Math.cos(el * rad)) - el * rad;
  const top = clamp(p.el, 1, 89.5);
  const peak = p.peak !== null && p.peak >= p.start && p.peak <= p.end ? p.peak : (p.start + p.end) / 2;
  const before = t < peak;
  const near = under(top);
  const reach = Math.sqrt(Math.max(0, under(clamp((before ? p.el0 : p.el1) ?? PASS_EL, 1, top)) ** 2 - near * near));
  const along = reach * clamp((t - peak) / Math.max(1, before ? peak - p.start : p.end - peak), -1, 1);
  const angle = Math.hypot(near, along);
  return { k, el: Math.atan2(Math.cos(angle) - ratio, Math.sin(angle)) / rad, off: Math.atan2(along, near) / rad };
}

// Sky conditions from the cloud cover: clear up to a quarter, some clouds up to 60 %, overcast above.
export const skyOf = (clouds) => (clouds === null || clouds === undefined ? null : clouds <= 25 ? "clear" : clouds <= 60 ? "some" : "overcast");
export const brightnessOf = (mag) => (mag === null ? null : mag <= -2 ? "very_bright" : mag <= 2 ? "bright" : "faint");

// The cloud cover an hourly forecast tells for `at`, its condition standing in for a missing figure.
export const CLOUDS_OF = { "clear-night": 0, sunny: 0, windy: 0, partlycloudy: 45 };
export const forecastClouds = (forecast, at) => {
  const f = (forecast || []).map((x) => [Math.abs(parseTime(x.datetime) - at), x]).sort((x, y) => x[0] - y[0])[0];
  if (!f || !(f[0] <= 90 * 60e3)) return null;
  return num(f[1].cloud_coverage) ?? (f[1].condition ? (CLOUDS_OF[f[1].condition] ?? 90) : null);
};
// The weather entity whose hourly forecast tells the clouds: `weather_entity`, else the first one that has it.
export const weatherId = (hass, config) =>
  config?.weather_entity || Object.keys(hass.states || {}).find((id) => id.startsWith("weather.") && (num(hass.states[id].attributes?.supported_features) ?? 0) & 2);

// What the cards show: the pass under way (live), else the next one, and the ones after it. null without any.
export function satelliteModel(hass, config, now, forecast) {
  const all = mergePasses(passIds(hass, config).flatMap((id) => passesOf(hass.states?.[id])));
  const list = all.map((p) => ({ ...p, sure: p.end !== null, end: p.end ?? p.start + PASS_MS })).filter((p) => p.end > now && p.start < now + 10 * DAY_MS);
  if (!list.length) return null;
  // Some integrations tell no clouds: the weather forecast does, asked for only then.
  const needsClouds = list.some((p) => p.clouds === null);
  for (const p of list) p.clouds ??= forecastClouds(forecast, p.start);
  // Several at once: the space stations first, then the brightest.
  const rank = (p) => (p.name === "ISS" || p.name === "Tiangong" ? -10 : (p.mag ?? 3));
  const current = list.filter((p) => p.start <= now).sort((a, b) => rank(a) - rank(b));
  const later = list.filter((p) => p.start > now);
  const live = current.length > 0;
  const first = live ? current[0] : later[0];
  const next = live ? later : later.slice(1);
  return { pass: first, live, soon: !live && first.start - now <= HOUR_MS, today: live || first.start - now <= DAY_MS, at: live ? passAt(first, now) : null, next: next.slice(0, 5), needsClouds };
}
