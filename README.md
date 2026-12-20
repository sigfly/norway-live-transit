# Norway Live Transit

An interactive map of recent public transport positions in Norway. Search by line, operator, stop or vehicle ID. Select a vehicle to see its reported delay, endpoints and planned route when available.

## Run the map

Download [index.html](index.html) and open it in a modern browser, or serve this directory with any static web server. The page needs internet access for map tiles, vehicle feeds and journey details. It has no build step or API key requirement.

## Map controls

- **Punctuality** colors vehicles by schedule deviation. Select a color to filter, or change the thresholds in minutes. Gray means no usable delay was reported.
- **Follow route** loads planned paths for selected vehicles and nearby vehicles when zoomed in. Use **Show full route** for the entire journey.
- **Movement** offers direct updates, short transitions and continuous playback. Continuous playback defaults to a 20-second buffer. Increase the buffer if reports arrive irregularly.

## Data and limitations

The map requests [Entur’s SIRI VM and GTFS Realtime feeds](https://developer.entur.no/open-data/realtime) every 15 seconds while visible. Positions older than two minutes expire. Coverage varies by operator. Ruter local bus positions are absent from these feeds, including the Eidsvoll area.

[Entur Journey Planner](https://developer.entur.no/docs/open-services/journey-planner) supplies planned geometry and stop names. Positions between GPS reports are estimates. The map falls back to straight-line interpolation when route matching fails. A vehicle can stop moving on screen while awaiting another report.

Map tiles and the simplified Norwegian mainland coverage boundary come from [Kartverket](https://www.kartverket.no/). The fallback map uses [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The page embeds [Leaflet](https://leafletjs.com/) and its BSD 2-Clause license.

## Revision history

The first eight commits preserve successive standalone HTML snapshots under the common filename `index.html`. Their order reflects feature development. Commit dates record the import. The latest revision translates the interface into English and keeps operator and place names as provided by Entur.

See [CHANGELOG.md](CHANGELOG.md) for the feature history.
