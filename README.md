# Norway Live Transit

An interactive map of recent public transport positions in Norway. Search by line, operator, stop or vehicle ID. Select a vehicle to see its reported delay, endpoints and planned route when available.

## Run the map

Download [index.html](index.html) and open it in a modern browser, or serve this directory with any static web server. The page needs internet access for map tiles, vehicle feeds and journey details. It has no build step or API key requirement.

## Map controls

Open **App info** at the top of the map for a three-step walkthrough and seven expandable topics. The color legend reflects your saved punctuality thresholds.

- **Punctuality** colors vehicles by schedule deviation. Select a color to filter, or change the thresholds in minutes. Gray means no usable delay was reported.
- **Follow route** loads planned paths for selected vehicles and nearby vehicles when zoomed in. Use **Show full route** for the entire journey.
- **Estimated speed** appears in the vehicle popup. Enable **Map speed** to add labels to individual markers. Estimates use matched route distance or straight-line GPS distance over 2–60 seconds. Movement under 7 metres counts as zero. Direct and Smooth use the latest pair until the last fix is 45 seconds old. Continuous uses the displayed segment and hides speed while waiting.
- **Movement** defaults to Direct and remembers your selection. Smooth adds short transitions. Continuous playback defaults to **Auto** with a 20-second minimum. Each vehicle adapts to the age and arrival times of its own GPS fixes. Auto can target up to 30 seconds beyond the selected minimum. Turn it off for a fixed playback delay. Select a vehicle to see its current playback delay or the age of the last fix during a gap.

## Data and limitations

The [Norwegian SIRI-VM profile](https://entur.atlassian.net/wiki/spaces/PUBLIC/pages/637370425/) defines MonitoredCall as the previous or current stop. The popup reads StopPointName and VehicleAtStop from that record. The app matches the reported quay to the ordered journey stops. When a usable SIRI match is missing, it can use a GTFS-RT stop ID with stop sequence and status. Ambiguous matches leave neighbouring stops hidden. Next scheduled is a planned call and can be skipped. Stop information follows the live report even during delayed playback. These fields do not indicate passenger stop requests.

The map requests [Entur’s SIRI VM and GTFS Realtime feeds](https://developer.entur.no/open-data/realtime) every 15 seconds while visible. Positions older than two minutes expire. Coverage varies by operator. Ruter local bus positions are absent from these feeds, including the Eidsvoll area.

[Entur Journey Planner](https://developer.entur.no/docs/open-services/journey-planner) supplies planned geometry and stop names. Positions between GPS reports are estimates. The map falls back to straight-line interpolation when route matching fails. A vehicle can stop moving on screen while awaiting another report.

Map tiles and the simplified Norwegian mainland coverage boundary come from [Kartverket](https://www.kartverket.no/). The fallback map uses [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The page embeds [Leaflet](https://leafletjs.com/) and its BSD 2-Clause license.

## Revision history

The first eight commits preserve successive standalone HTML snapshots under the common filename `index.html`. Their order reflects feature development. Commit dates record the import. Revision 9 translates the interface into English and keeps operator and place names as provided by Entur. Revision 10 processes feeds independently and adds adaptive playback. Run `node test-playback.cjs` to check simulated delivery delays, repeated timestamps and outages. Run `node test-speed.cjs` to check speed estimates and route matching.

See [CHANGELOG.md](CHANGELOG.md) for the feature history.
