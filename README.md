# ha-sky-card

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-sky-card/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-sky-card/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-sky-card/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-sky-card/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-sky-card/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-sky-card/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-sky-card)](https://github.com/juju35/ha-sky-card/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-sky-card/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/images/icon.svg" alt="Sky Card" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-sky-card">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

<p align="center">
  <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/images/sun.svg" alt="Sun" width="64">&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/images/moon.svg" alt="Moon" width="64">&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/images/lunar_phase.png" alt="Lunar Phase" width="64">&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/images/season.svg" alt="Season" width="64">
</p>

<p align="center">
  <a href="https://github.com/kedube/ha-iss-tracker"><img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/images/iss_tracker.png" alt="ISS Tracker" width="48"></a>&nbsp;&nbsp;
  <a href="https://github.com/wildekek/ha-see-a-satellite"><img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/images/see_a_satellite.png" alt="See A Satellite Tonight" width="48"></a>&nbsp;&nbsp;
  <a href="https://github.com/mb26-dev/ha-orbitarium"><img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/images/orbitarium.png" alt="Orbitarium" width="48"></a>&nbsp;&nbsp;
  <a href="https://github.com/djtimca/hasatellitetracker"><img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/images/satellitetracker.png" alt="Satellite Tracker (N2YO)" width="48"></a>&nbsp;&nbsp;
  <a href="https://github.com/dirtyharryiv/iss_spotter"><img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/images/iss_spotter.png" alt="ISS Spotter" width="48"></a>
</p>

Animated Lovelace cards for Home Assistant showing the **sun**, the **moon** and the **season**: a sky band whose colors follow the sun's elevation with the sun's arc of the day drawn inside it, the length of the day and its change since yesterday, the moon's phase drawn as it looks tonight with its illumination and the next full or new moon, dawn and dusk, the season with the days left until the next one, and the next visible **passes of the ISS and other satellites**: when to go out, where to look and whether the sky will be clear.

The cards work on top of the [Sun](https://www.home-assistant.io/integrations/sun/) integration (`sun.sun`), the [Moon](https://www.home-assistant.io/integrations/moon/) and [Season](https://www.home-assistant.io/integrations/season/) integrations and, when it is installed, the [Lunar Phase](https://github.com/ngocjohn/lunar-phase) custom integration. The satellite passes come from one of the satellite integrations [listed below](#supported-integrations), if you have one. Their entities are **discovered automatically**; whatever is missing (the moon's illumination, the next full and new moons, moonrise and moonset, the season) is **computed by the card** from your home location.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-sky-card&category=plugin)

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/screenshots/card.png" alt="Sky card by day" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/screenshots/card-night.png" alt="Sky card by night" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/screenshots/mini-card.png" alt="Sky mini card by day" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/screenshots/mini-card-night.png" alt="Sky mini card by night" width="380"> |

## Features

- Two cards: a full **Sky Card** (`custom:sky-card`) and a compact **Sky Mini Card** (`custom:sky-mini-card`)
- **Illustrated header** (90 px): the title on a sky tinted by the light of the moment, a little scene at its right — the arc of the day (or of the night) with the sun, or the moon drawn with its phase, where it is on it, setting behind the hills, clouds and birds by day, the golden glow, the evening star of the blue hour, stars and a shooting star at night — over a lawn strip; night picture with Home Assistant's dark theme (or forced by `illustration_theme`), the sky tinted by the light of the moment either way. The round badge (sun by day, moon by night) is coloured by the light of the moment (**Day**, **Golden hour**, **Blue hour**, **Night**, also in its tooltip), the **next event** as subtitle (*Golden hour at 16:14*, *Sunset at 17:04*, *Sunrise at 08:08*). `illustration: false` brings back the classic header with the light of the moment as a pill
- **Sky band** whose colors follow the sun's elevation — day blue, the warm golden hour, the blue hour, the dark night with twinkling stars — with the **sun's arc** of the day inside it: dashed from sunrise to sunset, solid up to now, the sun where it is; by night the arc runs from the sunset to the next sunrise and the **moon, drawn with its phase**, crosses it. Sunrise and sunset times sit in its bottom corners
- Four tiles: **Daylight** (length of the day and its change since yesterday), **Moon** (phase drawn as it looks, illumination, next full or new moon), **Dawn · dusk** (civil twilight, with the solar noon), **Season** (current season and days until the next one)
- **Satellite passes**, as soon as one of the [supported satellite integrations](#supported-integrations) is installed:
  - a tile with the **next visible pass** (ISS, Tiangong, Starlink…): how long until it, when and for how long, its path from where it appears to where it goes with its highest elevation, and the **viewing conditions** (clear sky, some clouds, overcast; how bright it gets)
  - the **following passes** in a section folded by default
  - **while it lasts**, the sky band follows the satellite live across the sky, seen facing its highest point, and the header tells where to look (*ISS now · look S, 60°*), the space station crossing it over someone at a telescope — out from an hour before
  - on the mini card, a line with the next pass from a day before, and its strip following the satellite
- **Details** section, folded by default: golden and blue hours (morning and evening), solar noon and the sun's highest elevation, current elevation and azimuth, moonrise and moonset, the moon's age, the next full and new moons, the next solstice or equinox
- Animations: the sun (or the moon) sliding along its arc to where it is, its rays and glow, drifting clouds and a flock of birds, the shimmering horizon of the golden hour with its tinted clouds and the sun's reflection on the ground, the evening star of the blue hour, twinkling stars, a shooting star and a veil of cloud at night, colors fading from one light to the next, and animated icons in the header and the tiles (see [Animations](#animations)); `animations: false` and `prefers-reduced-motion` keep it still
- Detail button on the mini card (top right): it switches the mini card to the full card's content and back; a click anywhere outside the card brings the compact view back
- Click the band or a tile to open the more-info dialog of its entity
- Visual editor in the dashboard UI for both cards (no YAML needed)
- Sections view: the full card takes 12 columns by default and at least 6, the mini card 6; narrow widths get their own layout
- Light and dark mode, English, French, German, Spanish, Italian, Dutch, European Portuguese, Polish, Serbian (Cyrillic and Latin), Romanian, Danish, Swedish, Bulgarian, Russian, Ukrainian, Hungarian, Slovak, Czech, Slovenian, Latvian and Greek
- No external dependency: every picture is drawn in SVG

## Supported integrations

| Integration | What the cards read |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/images/sun.svg" alt="" width="16"> [Sun](https://www.home-assistant.io/integrations/sun/) (core, `sun`) | `sun.sun`: next dawn, sunrise, solar noon, sunset and dusk, elevation, azimuth |
| <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/images/moon.svg" alt="" width="16"> [Moon](https://www.home-assistant.io/integrations/moon/) (core, `moon`) | Moon phase (`sensor.moon_phase`) |
| <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/images/lunar_phase.png" alt="" width="16"> [Lunar Phase](https://github.com/ngocjohn/lunar-phase) (custom, `lunar_phase`, optional) | Phase, illumination, moon age, moonrise, moonset, next full moon, next new moon — from its phase sensor's attributes or its separate sensors |
| <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/images/season.svg" alt="" width="16"> [Season](https://www.home-assistant.io/integrations/season/) (core, `season`) | Current season (`sensor.season`) |
| <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/images/iss_tracker.png" alt="" width="16"> [ISS Tracker](https://github.com/kedube/ha-iss-tracker) (custom, `iss_tracker`, optional) | Next visible passes of the ISS: start, peak and end with their direction and elevation, magnitude, fading into the Earth's shadow |
| <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/images/see_a_satellite.png" alt="" width="16"> [See A Satellite Tonight](https://github.com/wildekek/ha-see-a-satellite) (custom, `see_a_satellite`, optional) | Next pass of any bright satellite (directions, elevations, magnitude) and those of the next 24 hours, with their cloud cover |
| <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/images/orbitarium.png" alt="" width="16"> [Orbitarium](https://github.com/mb26-dev/ha-orbitarium) (custom, `orbitarium`, optional) | Next visible passes of each tracked satellite (ISS, Tiangong…): directions, highest elevation |
| <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/images/satellitetracker.png" alt="" width="16"> [Satellite Tracker (N2YO)](https://github.com/djtimca/hasatellitetracker) (custom, `satellitetracker`, optional) | The next five visual passes of each satellite followed: start, peak, end, directions, highest elevation (its radio passes are left out) |
| <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/images/iss_spotter.png" alt="" width="16"> [ISS Spotter](https://github.com/dirtyharryiv/iss_spotter) (custom, `iss_spotter`, optional) | Upcoming ISS sightings: start, highest point, end, elevation, where it appears |
| [Weather](https://www.home-assistant.io/integrations/weather/) (any entity with an hourly forecast, optional) | Cloud cover at the time of each pass, when the satellite integration does not tell it |

None of them is strictly required except a home location: see [Computed by the card](#computed-by-the-card).

## Prerequisites

Home Assistant 2024.8 or later. The Sun integration is set up by default with the home location; add the Moon and Season integrations (**Settings → Devices & services → Add integration**) for their sensors, and Lunar Phase if you want its values. For the satellite passes, install one of the satellite integrations listed above: the cards show nothing about them otherwise.

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-sky-card&category=plugin)

Then click **Install**, and reload your browser when the Marketplace asks you to.

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-sky-card` — Type: **Dashboard**
3. Open **Sky Card** and click **Install**
4. Clear your browser cache and refresh

The Marketplace adds the resource `/local/community/ha-sky-card/sky-card.js` for you.

### Manual

1. Download `sky-card.js` and the `sky-card.i18n.*.js` translation files from the [latest release](https://github.com/juju35/ha-sky-card/releases/latest)
2. Copy them all to `/config/www/` (without the translation files, the cards show in English)
3. Go to **Settings → Dashboards → ⋮ → Resources** → Add resource:
   - URL: `/local/sky-card.js`
   - Type: **JavaScript Module**
4. Clear your browser cache and refresh
<!-- ha-marketplace:exclude-end -->

## Configuration

### Card types

| Card | Type |
|---|---|
| Sky Card | `custom:sky-card` |
| Sky Mini Card | `custom:sky-mini-card` |

### Visual editor

Edit a dashboard, click **Add card** and search for **Sky Card** or **Sky Mini Card**. Set an optional title, choose what to show (sky band, tiles, satellite passes, details section), the season type, the weather entity and the language. The preview updates live, and options left at their default are kept out of the generated YAML.

### Minimal

```yaml
type: custom:sky-card
```

```yaml
type: custom:sky-mini-card
```

### Full options

```yaml
type: custom:sky-card
title: Sky
illustration: true
illustration_theme: auto
show_title: true
show_subtitle: true
show_sky: true
show_tiles: true
show_satellites: true
weather_entity: weather.home
satellites:
  - sensor.home_next_visible_pass
details: expanded
animations: true
season_type: meteorological
entities:
  lunar_phase: sensor.home_moon_phase
language: fr
```

```yaml
type: custom:sky-mini-card
zoom: true
details: hidden
language: fr
```

### Options reference

| Option | Card | Default | Description |
|---|---|---|---|
| `title` | both | `Sky` | Card title |
| `illustration` | both | `true` | Illustrated header: the sky scene with the sun or the moon on its arc and the lawn strip. `false` keeps the classic header (round icon, title, light-of-the-moment pill) |
| `illustration_theme` | both | `auto` | Illustration's picture: `auto` (night picture with Home Assistant's dark theme only), `day` or `night` |
| `show_title` | both | `true` | Show the title in the header (e.g. `false` under a section heading of your own) |
| `show_subtitle` | both | `true` | Show the next event under the title |
| `zoom` | mini | `true` | Detail button at the top right of the mini card: it shows the full card's content (with the same options, so `show_sky`, `show_tiles`, `details`… can be set on the mini card too, in YAML or in its visual editor) and switches back; a click outside the card also brings the compact view back. `false` removes the button |
| `show_sky` | both | `true` | Sky band with the sun's arc |
| `show_tiles` | both | `true` | Daylight, Moon, Dawn · dusk and Season tiles (the satellite tile has its own option, `show_satellites`) |
| `show_satellites` | both | `true` | Satellite passes: the tile and its list, the band and the header during a pass, the mini card's line. Nothing shows without a satellite integration |
| `weather_entity` | both | Auto | Weather entity whose hourly forecast tells the clouds at the time of the passes, when their integration does not (the first one with an hourly forecast by default) |
| `satellites` | both | — | YAML only. List of the pass sensors to read, replacing the ones found (e.g. to follow the ISS alone) |
| `details` | both | `collapsed` | Details section: `collapsed` (folded, click its title to unfold it — or Tab to it and press Enter or Space), `expanded` (unfolded) or `hidden`. Unfolded, it folds back on a click anywhere else and when the card leaves the page |
| `animations` | both | `true` | `false` keeps the card still (the sun and moon at their place, no twinkling, still icons). `false` stops everything that moves in this card, its transitions too |
| `season_type` | both | `astronomical` | Season computed by the card when there is no Season sensor, and its next change: `astronomical` (solstices and equinoxes) or `meteorological` (1st of March, June, September, December) |
| `entities` | both | — | YAML only. Map of entities replacing the ones found: `sun`, `moon_phase`, `lunar_phase`, `moonrise`, `moonset`, `illumination`, `moon_age`, `next_full_moon`, `next_new_moon`, `season` |
| `language` | both | Auto | Force language: `en`, `fr`, `de`, `es`, `it`, `nl`, `pt`, `pl`, `sr`, `sr-Latn`, `ro`, `da`, `sv`, `bg`, `ru`, `uk`, `hu`, `sk`, `cs`, `sl`, `lv` or `el` (auto-detects from HA settings) |

## Screenshots

### Animations

The sky band plays one animation per light of the day, and the header and the tiles' icons move too; every animation honours `animations: false` and `prefers-reduced-motion`. When the card appears, the sun (or the moon) slides along its arc to where it is now; afterwards it moves on minute by minute and the colors of the band fade from one light to the next.

By day, the sun on its arc with turning rays and a breathing glow, clouds drifting across the blue sky and, now and then, a flock of birds crossing it:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/screenshots/day.gif" alt="day animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/screenshots/day-dark.gif" alt="day animation dark" width="400"> |

In the golden hour, the low orange sun close to the sunset, the warm glow of the horizon shimmering, clouds tinted by the low sun and its reflection rippling on the ground:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/screenshots/golden-hour.gif" alt="golden hour animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/screenshots/golden-hour-dark.gif" alt="golden hour animation dark" width="400"> |

In the blue hour, the deep blue sky after the sunset with its first stars, and the evening star (the morning star before the sunrise) shining over the horizon on the sun's side:

| Dark | Light |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/screenshots/blue-hour.gif" alt="blue hour animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/screenshots/blue-hour-light.gif" alt="blue hour animation light" width="400"> |

At night, the moon with its phase crossing the night arc from the sunset to the sunrise, twinkling stars, a shooting star and a thin veil of cloud slowly passing:

| Dark | Light |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/screenshots/night.gif" alt="night animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/screenshots/night-light.gif" alt="night animation light" width="400"> |

The tiles: the daylight sun turning, the moon glowing as bright as it is lit, the half sun rising and setting on the dawn · dusk tile, and the season's own picture (a flower swaying in spring, the summer sun's turning rays, leaves falling in autumn, snow in winter). The header badge's sun turns too, its moon rocks by night:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/screenshots/tiles.gif" alt="tiles animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/screenshots/tiles-dark.gif" alt="tiles animation dark" width="400"> |

During a pass of the space station, its glow breathing at the end of its trail and its panels glinting in the sun, the telescope following it:

| Dark | Light |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/screenshots/satellite.gif" alt="satellite pass animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/screenshots/satellite-light.gif" alt="satellite pass animation light" width="400"> |

The mini card: the sun on its strip glowing (the moon by night), the header badge's sun turning and the moon's glow:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/screenshots/mini-strip.gif" alt="mini card animation" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/screenshots/mini-strip-dark.gif" alt="mini card animation dark" width="380"> |

### Cards

The full card by day, in the golden hour and at night (Paris, 20 November 2026, a waxing gibbous moon four days before the full moon):

| | Day | Golden hour | Night |
|---|---|---|---|
| Light | <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/screenshots/card.png" alt="card" width="300"> | <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/screenshots/card-golden-hour.png" alt="card golden hour" width="300"> | <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/screenshots/card-night-light.png" alt="card night light" width="300"> |
| Dark | <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/screenshots/card-dark.png" alt="card dark" width="300"> | <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/screenshots/card-golden-hour-dark.png" alt="card golden hour dark" width="300"> | <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/screenshots/card-night.png" alt="card night" width="300"> |

The details section unfolded:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/screenshots/card-details.png" alt="card details" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/screenshots/card-details-dark.png" alt="card details dark" width="400"> |

The next pass of the space station, with the following passes unfolded, then the card during the pass:

| | Before | During |
|---|---|---|
| Dark | <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/screenshots/satellite-next.png" alt="next satellite pass" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/screenshots/satellite-live.png" alt="satellite pass under way" width="400"> |
| Light | <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/screenshots/satellite-next-light.png" alt="next satellite pass light" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/screenshots/satellite-live-light.png" alt="satellite pass under way light" width="400"> |

| | Before (mini card) | During (mini card) |
|---|---|---|
| Dark | <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/screenshots/mini-satellite-next.png" alt="mini card next satellite pass" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/screenshots/mini-satellite-live.png" alt="mini card satellite pass under way" width="380"> |
| Light | <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/screenshots/mini-satellite-next-light.png" alt="mini card next satellite pass light" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/screenshots/mini-satellite-live-light.png" alt="mini card satellite pass under way light" width="380"> |

With the core integrations only (Sun, Moon, Season, no Lunar Phase): the moon's illumination and its next full moon are computed by the card (`details: hidden`):

| Dark | Light |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/screenshots/card-core.png" alt="card core integrations" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/screenshots/card-core-light.png" alt="card core integrations light" width="400"> |

The mini card by day and at night (by night its strip runs from the sunset to the next sunrise), and its detailed view after a click on the detail button:

| | Day | Night |
|---|---|---|
| Light | <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/screenshots/mini-card.png" alt="mini card" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/screenshots/mini-card-night-light.png" alt="mini card night light" width="380"> |
| Dark | <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/screenshots/mini-card-dark.png" alt="mini card dark" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/screenshots/mini-card-night.png" alt="mini card night" width="380"> |

| Detail view, light | Detail view, dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/screenshots/mini-card-zoom.png" alt="mini card zoomed" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/screenshots/mini-card-zoom-dark.png" alt="mini card zoomed dark" width="400"> |

Narrow widths: the full card at 238 px (the tiles stack their icon above the text) and the mini card at 170 px (the sunrise and sunset icons give way). The status pill goes under the subtitle when the title leaves it no room, and keeps its dot only at 200 px or less, its label in its tooltip, so it never leaves the card:

| | Full card | Mini card |
|---|---|---|
| Light | <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/screenshots/card-narrow.png" alt="narrow card" width="240"> | <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/screenshots/mini-card-narrow.png" alt="narrow mini card" width="180"> |
| Dark | <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/screenshots/card-narrow-dark.png" alt="narrow card dark" width="240"> | <img src="https://raw.githubusercontent.com/juju35/ha-sky-card/main/screenshots/mini-card-narrow-dark.png" alt="narrow mini card dark" width="180"> |

## How it works

The cards find their entities in the Home Assistant entity registry by integration (`sun`, `moon`, `season`, `lunar_phase`), whatever their entity ids or language, else under their usual ids (`sun.sun`, `sensor.moon_phase`, `sensor.season`). The satellite integrations' pass sensors are found the same way and read by their attributes; the `satellites` option names them instead. Lunar Phase sensors are matched by their translation key or the end of their entity id (`…_moon_rise`, `…_next_full_moon`…). The cards are redrawn every minute while they are on the page (every ten seconds during a satellite pass), and patched in place so that the animations go on.

### The light of the moment

From the sun's elevation (`sun.sun`, else computed): **Day** above 6°, **Golden hour** from 6° to −4°, **Blue hour** from −4° to −6° (the end of civil twilight), **Night** below. The sky band's colors are blended from the elevation, so they shift little by little through the day. The subtitle shows the first event to come among the evening golden hour, the sunset and the next sunrise.

### Satellite passes

The passes come from the installed satellite integrations: the card computes no orbit. The same pass told by two of them is shown once, each filling in what the other leaves out. When several satellites pass at once, the card follows the space stations first, then the brightest. What an integration does not tell is left out: Satellite Tracker (N2YO) and ISS Spotter do not tell the direction of the highest point, so the header then says that the satellite is visible without where to look.

During a pass, the current elevation and direction are **estimated** from its start, highest point and end, within a few degrees. The sky is **clear** up to 25 % of clouds, with **some clouds** up to 60 %, **overcast** above; a pass is **very bright** from magnitude −2, **bright** up to 2, **faint** above.

### Computed by the card

Today's sun times come from `sun.sun`; with the home location the card also computes them for the whole day (golden and blue hours, yesterday's daylight for the change, yesterday's sunset and tomorrow's sunrise for the night arc) with NOAA's solar equations. Without Lunar Phase, the moon's illumination comes from the sun–moon elongation (main terms of Meeus' lunar theory, chapters 47–48), the next full and new moons from Meeus' phase series (chapter 49, within a few minutes), moonrise and moonset from the moon's altitude, and the phase name from the moon's age when there is no Moon sensor either. Without a Season sensor, the season comes from the solstices and equinoxes (Meeus, chapter 27) or the meteorological dates (`season_type`), swapped in the southern hemisphere, where the moon's lit side is mirrored too. The details section shows a hint (tooltip) when part of it is computed.

## Development

```bash
npm install
npm run build        # bundles src/ into dist/sky-card.js (translations split into dist/sky-card.i18n.*.js)
npm run check        # builds and checks the card (run in CI)
npm test             # unit tests (node --test)
npm run screenshots  # renders the cards (and one GIF per animated state, needs ffmpeg) with mock data into screenshots/
```

The source is split into ES modules under `src/` (entry `src/index.js`); `npm run build` assembles them (`scripts/bundle.mjs`) into the single file the Marketplace serves.

`dist/` is not committed: `npm run build` creates it locally, CI builds it on every push, and the release workflow attaches the built files to the release, which is where the Marketplace installs it from. The **Screenshots** workflow re-renders the captures on every pull request that touches the card and commits them to the pull request's branch when a pixel changed.

### Releasing

1. Bump `version` in `package.json` (and `package-lock.json` with `npm install`)
2. Add a `## <version>` section at the top of [CHANGELOG.md](https://github.com/juju35/ha-sky-card/blob/main/CHANGELOG.md)
3. Merge to `main`, then run the **Release** workflow by hand (`gh workflow run release.yml`): it builds the card, creates the tag and the GitHub release with the changelog section as notes, and attaches `sky-card.js` and its translation files

## Translations

The cards auto-detect the language from your Home Assistant settings. Currently supported:

| Language | Code |
|---|---|
| English | `en` |
| Français | `fr` |
| Deutsch | `de` |
| Español | `es` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português (European; also used for `pt-BR`) | `pt` |
| Polski | `pl` |
| Српски | `sr` |
| Srpski (latinica) | `sr-Latn` |
| Română | `ro` |
| Dansk | `da` |
| Svenska | `sv` |
| Български | `bg` |
| Русский | `ru` |
| Українська | `uk` |
| Magyar | `hu` |
| Slovenčina | `sk` |
| Čeština | `cs` |
| Slovenščina | `sl` |
| Latviešu | `lv` |
| Ελληνικά | `el` |

Contributions for additional languages are welcome!

## Credits

Astronomical algorithms after Jean Meeus, *Astronomical Algorithms* (2nd edition), and NOAA's solar calculator. The Lunar Phase logo comes from the [Home Assistant brands](https://github.com/home-assistant/brands) repository. The satellite integrations' logos come from their own repositories. This project is not affiliated with the Lunar Phase project or the satellite integrations.

## License

[MIT](https://github.com/juju35/ha-sky-card/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
