# Roomglass Card

A standalone Home Assistant dashboard card for rooms and zones. It uses a dark-glass layout with a summary header, room tiles, status chips, and tap controls. The card is configured entirely in the visual editor, and you map your own entities there.

## Screenshots

All screenshots use demo data.

### Mixed columns

A multi-room deck in the Mixed Columns layout. Full-height rooms sit beside stacked pairs, with occupancy, lights-on, and door summary pills in the header.

![Mixed Columns layout with a multi-room deck](docs/images/view-mixed.png)

### Vertical stack and equal grid

The Compact Vertical Stack on the left, and the Standard 3-column equal grid on the right.

![Compact vertical stack beside a standard three-column equal grid](docs/images/view-stack-grid.png)

### Visual editor

The GUI editor with density and layout options, native entity pickers, and the room list.

![Visual editor showing layout options, entity pickers, and the room list](docs/images/view-editor.png)

## Features

- Three layouts: Mixed Columns, Equal Grid, and Vertical Stack
- Three densities: Compact, Standard, and Comfortable
- Summary pills for occupied rooms, lights that are on, and a door or lock
- Room tiles with optional occupancy, temperature, and humidity
- Status chips for toggles, door and lock state, windows, and curtains
- Controls for lights, fans, locks, and other entities, with optional confirm on tap
- Optional All Lights Off button
- Full visual editor, including Auto-Detect from Areas
- Until rooms are configured, and in the card picker, the card shows a demo preview

## Installation

### Marketplace

Once **Roomglass Card** is available in the Marketplace, you can install it by searching for it:

1. Open Settings > Marketplace (HACS).
2. Search for **Roomglass Card**.
3. Open it and click **Download**.
4. Reload your browser.
5. If the resource is not added automatically, add the card's JavaScript file as a JavaScript module. The Marketplace serves it from `/local/community/roomglass-card/roomglass-card.js`; older HACS installs use `/hacsfiles/roomglass-card/roomglass-card.js`.

Until then, use the custom repository steps below.

### Manual: add as a custom repository

1. Open the Marketplace (Settings > Marketplace) or HACS.
2. Open the menu and choose **Custom repositories**.
3. Add `https://github.com/iBgeek/roomglass-card` and set the category to **Dashboard**.
4. Install **Roomglass Card**.
5. If the resource is not added automatically, add the card's JavaScript file as a JavaScript module. The Marketplace serves it from `/local/community/roomglass-card/roomglass-card.js`; older HACS installs use `/hacsfiles/roomglass-card/roomglass-card.js`.

### Manual

1. Copy `roomglass-card.js` to `/config/www/roomglass-card/roomglass-card.js`.
2. Add a dashboard resource:

```yaml
url: /local/roomglass-card/roomglass-card.js
type: module
```

3. Add the card from the dashboard editor, or use the YAML below.

## Configuration

Open the card editor. It has three sections:

1. **General & Layout** — title, subtitle, density, layout, grid columns, summary pills, and the door summary entities.
2. **Rooms & Zones** — add rooms, reorder them, and map occupancy, temperature, humidity, chips, and controls. Auto-Detect from Areas can fill rooms from your Home Assistant areas.
3. **Appearance & Visibility** — telemetry pills, icons, background, borders, maximum width, and font scale.

### Options

| Option | Default | Description |
| --- | --- | --- |
| `title` | `Zones & Room Controls` | Header title. |
| `subtitle` | auto | Header subtitle. Leave blank to build it from the room count. |
| `density` | `standard` | `compact`, `standard`, or `comfortable`. |
| `layout_mode` | `mixed` | `mixed`, `grid`, or `stack`. |
| `columns` | `auto` | Equal-grid columns: `auto`, `1`, `2`, `3`, or `4`. |
| `compact_rows` | `false` | In stack mode, show icon-only pill controls. |
| `door_summary_entity` | none | Door or status entity for the header pill. |
| `door_summary_lock_entity` | none | Optional companion lock for the header pill. |
| `door_summary_label` | `FRONT DOOR` | Label used on the door summary pill. |
| `max_width` | full | Maximum card width in pixels. |
| `font_scale` | `1` | Font scale from 0.8 to 1.3. |

Visibility options default to `true`: `show_header`, `show_summary_pills`, `show_occupancy_pill`, `show_lights_pill`, `show_door_pill`, `show_telemetry`, `show_icons`, `show_background`, and `show_borders`. `show_all_lights_off` defaults to `false`.

Each room can set `name`, `tile_size` (`tall` or `stacked`), `occupancy_entity`, `temperature_entity`, `humidity_entity`, `chips`, and `controls`.

### YAML example

```yaml
type: custom:roomglass-card
title: Zones & Room Controls
density: standard
layout_mode: mixed
door_summary_entity: binary_sensor.entry_door
door_summary_lock_entity: lock.entry_lock
door_summary_label: ENTRY DOOR
rooms:
  - name: Living Room
    tile_size: tall
    occupancy_entity: binary_sensor.living_room_occupancy
    temperature_entity: sensor.living_room_temperature
    controls:
      - label: Floor Lamps
        entity: light.living_room_floor_lamps
        icon: lamp
      - label: Overhead
        entity: light.living_room_overhead
        icon: ceiling
  - name: Kitchen
    tile_size: stacked
    temperature_entity: sensor.kitchen_temperature
    controls:
      - label: Kitchen Lights
        entity: light.kitchen_lights
        icon: bulb
```

Replace the example entities with your own.

## License

MIT. See [LICENSE](LICENSE).
