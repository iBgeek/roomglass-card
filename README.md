# Roomglass Card

A standalone Home Assistant dashboard card for rooms and zones. It uses a dark-glass layout with a summary header, room tiles, status chips, and tap controls. The card is configured entirely in the visual editor, and you map your own entities there.

## Screenshots

All screenshots use demo data.

### Mixed columns

A multi-room deck in the Mixed Columns layout. Full-height rooms sit beside stacked pairs, with occupancy, lights-on, and door summary pills in the header.

![Mixed columns](docs/images/view-mixed.png)

### Wide stacked rooms on desktop

Give a stacked column more width with `column_weight` to keep four buttons on one row.

![Wide stacked rooms on desktop](docs/images/view-wide-stacked.png)

### Stacked rooms on a narrow screen

On a narrow screen, the same buttons wrap onto additional rows.

![Stacked rooms on a narrow screen](docs/images/view-stacked-narrow.png)

### Equal grid

A two-column equal grid with comfortable density.

![Equal grid](docs/images/view-grid.png)

### Vertical stack

One row per room.

![Vertical stack](docs/images/view-stack.png)

### Compact vertical stack with icon-only controls

Compact density with `compact_rows: true`.

![Compact vertical stack with icon-only controls](docs/images/view-stack-compact.png)

### Minimal card

A single room with summary pills and telemetry hidden.

![Minimal card](docs/images/view-minimal.png)

### All Lights Off button

An optional button in the header turns off the lights configured in the card.

![All Lights Off button](docs/images/view-all-off.png)

### Visual editor

General settings for the title, density, layout, and summary pills.

![Visual editor](docs/images/view-editor.png)

### Room and chip settings

Configure chip actions, separate action entities, optional icons, icon-only chips, and light controls for each room.

![Room and chip settings](docs/images/editor-room-chips.png)

### Appearance settings

Appearance and visibility settings in the visual editor.

![Appearance settings](docs/images/editor-appearance.png)

### Card picker preview

Before any rooms are configured, the card shows a generic demo preview.

![Card picker preview](docs/images/picker-preview.png)

## Features

- Three layouts: Mixed Columns, Equal Grid, and Vertical Stack
- Three densities: Compact, Standard, and Comfortable
- Summary pills for occupied rooms, lights that are on, and a door or lock
- Room tiles with optional occupancy, temperature, and humidity
- Configurable chips for toggles, door and lock state, windows, and covers, with optional icons and separate action entities
- Controls for lights, fans, locks, and other entities, with optional confirm on tap
- Press and hold a light, including a light group, to open Home Assistant's light controls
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
| `door_summary_label` | `ENTRY DOOR` | Label used on the door summary pill. |
| `max_width` | full | Maximum card width in pixels. |
| `font_scale` | `1` | Font scale from 0.8 to 1.3. |

Visibility options default to `true`: `show_header`, `show_summary_pills`, `show_occupancy_pill`, `show_lights_pill`, `show_door_pill`, `show_telemetry`, `show_icons`, `show_background`, and `show_borders`. `show_all_lights_off` defaults to `false`.

Each room can set `name`, `tile_size` (`tall` or `stacked`), `occupancy_entity`, `temperature_entity`, `humidity_entity`, `chips`, and `controls`.

### Chip options

| Option | Default | Description |
| --- | --- | --- |
| `label` | none | Text shown on the chip. |
| `entity` | none | Entity whose state the chip displays. |
| `mode` | `status` | Display style: `status`, `toggle`, `door_lock`, `curtain`, or `more_info`. The `curtain` style always shows only an icon. |
| `tap_action` | `more_info`, or `toggle` for `toggle` mode | `more_info`, `toggle`, or `none`. Toggling a cover uses `cover.toggle`. |
| `action_entity` | none | Separate entity to toggle, such as a cover, switch, light, fan, or script. |
| `icon` | none | Optional icon, for example `mdi:blinds`. |
| `icon_only` | `false` | Hide the chip text and show only the configured icon. |
| `lock_entity` | none | Companion lock for a `door_lock` chip. Without an `action_entity`, toggling a `door_lock` chip toggles this lock if set. |

### Controls and press and hold

Press and hold a control for half a second to open its More Info dialog. The card preloads Home Assistant's light dialog for dimmable and color lights, including light groups. Moving more than 10 pixels cancels the hold. Releasing after a hold does not also toggle the control. You can change the hold action for each control to Toggle or None in the visual editor.

A room in Mixed Columns mode defaults to `tile_size: tall`. Set `tile_size: stacked` for a stacked room, and set `column_weight` between 0.4 and 3 to adjust the width of its column.

### YAML example

```yaml
type: custom:roomglass-card
title: Example Rooms
density: standard
layout_mode: mixed
door_summary_entity: binary_sensor.example_door
door_summary_lock_entity: lock.example_lock
door_summary_label: ENTRY DOOR
rooms:
  - name: Example Room A
    tile_size: tall
    occupancy_entity: binary_sensor.example_occupancy
    temperature_entity: sensor.example_temperature
    chips:
      - label: Window
        entity: binary_sensor.example_window
        mode: status
        tap_action: toggle
        action_entity: cover.example_blind
        icon: mdi:blinds
    controls:
      - label: Example Lamp
        entity: light.example_lamp
        icon: lamp
      - label: Main Light
        entity: light.example_main
        icon: ceiling
  - name: Example Room B
    tile_size: stacked
    temperature_entity: sensor.example_temperature_2
    chips:
      - label: Example Fan
        entity: fan.example_fan
        mode: toggle
        tap_action: toggle
        icon: mdi:fan
        icon_only: true
    controls:
      - label: Example Light
        entity: light.example_light
        icon: bulb
```

Replace the example entities with your own.

## License

MIT. See [LICENSE](LICENSE).
