# Norway Live Transit

An interactive map of recent public transport positions in Norway. Filter live vehicles or search for bus stops and train stations by name to see their departure boards.

## Run the map

Download [index.html](index.html) and open it in a modern browser, or serve this directory with any static web server. The page needs internet access for map tiles, vehicle feeds and journey details. It has no build step or API key requirement.

## Map controls

Choose **English** or **Norsk** in the map panel to switch between English and Norwegian Bokmål. The app remembers your choice in this browser. Stop names and operator names stay as supplied by Entur.

### Location and walking directions

Allow location access to start near your current position. The crosshairs recenter the map. Approximate fixes, including Wi-Fi locations, also work for centering. Browsers report accuracy without reliably identifying the source. A blue dot and accuracy circle appear for fixes accurate to 50 metres or better. Location access requires a secure browser context, normally HTTPS or localhost. You can still use the map manually if permission is denied.

Choose **Closest bus stop** or **Closest train station** to send the current coordinates to Entur Journey Planner. The app looks for the nearest matching boarding point within 50 km and requests a walking route to the bus platform or station. The dotted path, distance and estimated walking time refer to the position when you pressed the button. Press it again to recalculate. **Departures** opens that location’s board. If routing fails, the app can still show the stop without drawing an invented path.

The app watches for position changes while visible and does not save your current coordinates. The displayed area determines which map tiles and nearby stops are requested.

### Mobile data

Phones open on **Stops** with **Live vehicles** off. Turn it on under **Vehicles** to download positions at zoom level 13 or closer. Zooming out pauses those requests. Desktops and tablets start with live vehicles on at all zoom levels. You can turn them off there too. The app uses browser device hints and touch screen dimensions to identify phones.

Stop searches, departures, favorites, map tiles and walking routes work independently and still use data. Vehicle pins on the departure board require recent live vehicle data. When active, the two position feeds cover all of Norway every 15 seconds, even if only a few vehicles are visible. Run `node test-mobile.cjs` to check the phone defaults, polling rules and walking route handling.

### Map cache

Open **App info → Map cache** to see storage use, choose a limit or clear the cache. The app keeps up to 8 MB of recent map images in memory. It saves viewed Kartverket tiles in this browser up to **100 MB** by default. Choose 25, 50, 100, 250 or 500 MB, or **Memory only** to remove saved tiles and stop saving new ones. Browser storage may be unavailable or evicted. Saved images can reveal which areas you viewed.

Each zoom level uses different tiles. New areas and expired tiles still need an internet connection. The app respects Kartverket’s cache lifetime up to four days and keeps up to 16 nearby stop areas in memory for 30 minutes each. **Clear map cache** removes the app’s saved tiles and in-memory caches. The current map stays visible. Favorites, language, live data and the browser’s own HTTP cache are separate. Run `node test-cache.cjs` to check expiration and eviction.

### Vehicle controls

Open **App info** at the top of the map for a three-step walkthrough and expandable topics. The color legend reflects your saved punctuality thresholds.

- **Vehicles** filters live vehicles by line, operator or vehicle ID. A stop name can also match a vehicle’s reported stop or known endpoints.
- **Stops** searches across Norway as you type, independently of vehicle filters and map zoom. Select a result to open its departure board. Train and bus results have separate icons and include the municipality when available. Use the arrow keys to move through the results and Enter to open one. Switching tabs preserves both search fields.
- **Punctuality** colors vehicles by schedule deviation. Select a color to filter, or change the thresholds in minutes. Gray means no usable delay was reported.
- **Follow route** loads planned paths for selected vehicles and nearby vehicles when zoomed in. Use **Show full route** for the entire journey.
- **Estimated speed** appears in the vehicle popup. Enable **Map speed** to add labels to individual markers. Estimates use matched route distance or straight-line GPS distance over 2–60 seconds. Movement under 7 metres counts as zero. Direct and Smooth use the latest pair until the last fix is 45 seconds old. Continuous uses the displayed segment and hides speed while waiting.
- **Movement** defaults to Direct and remembers your selection. Smooth adds short transitions. Continuous playback defaults to **Auto** with a 20-second minimum. Each vehicle adapts to the age and arrival times of its own GPS fixes. Auto can target up to 30 seconds beyond the selected minimum. Turn it off for a fixed playback delay. Select a vehicle to see its current playback delay or the age of the last fix during a gap.

## Departures

Search under **Stops**, or zoom in to level 14 or closer and select a round bus or train sign. The map loads stops independently of vehicle filters and live GPS coverage. Use **Hide stops** to clear the signs, or **Show stops** to restore them.

When opened from the map, the board starts in the direction of the next expected departure. **Change direction** switches to the other side when service is available. **Map** or Escape returns to the map.

Open **Destinations**, search for one or more intermediate or final stops, check them and choose **Apply filter**. The board shows up to nine departures serving any selected stop, ordered by expected time. The list excludes cancelled calls and stops where passengers cannot get off. Matching intermediate stops take priority in **Via**, and the destination column still shows where the service ends. **Show all** clears the filter for that direction. Each direction keeps its own selection through live updates and **Back to departures**. Opening a board from the map, search or favorites starts with all destinations.

Tap the **star** on the board to save a location and its current direction. Open **Favorite locations** on the map and select a stop to return to its board. Tap a filled star in either view to remove the favorite. Bus and train boards are separate favorites, even when their names match. You can save up to nine in this browser. If browser storage is blocked, favorites last only until the page closes or reloads.

- A small blue pin beside the line number marks a clickable departure. Select any part of that row, or focus its line number and press Enter, to see the vehicle on the map. **Back to departures** restores the station, direction and original map view. Your vehicle filters stay in place.
- A pin requires a single recent vehicle position matching the dated journey or the scheduled journey and service day. When the feed omits the service day, the app uses the Norwegian date of the report. Rows without a pin stay on the board. A live departure estimate can be available even when a vehicle position is missing.
- Each direction shows up to nine boardable departures in expected time order. Yellow highlights delays and blue highlights early departures. An asterisk marks timetable times without a live prediction. A dash indicates missing information or no intermediate stops.
- The clock uses Norwegian local time. The countdown uses minutes and seconds below one hour and hours, minutes and seconds from one hour onward. The board checks for new estimates every 15 seconds while visible.
- The countdown turns red at `00:00` and continues through `-01:00`. The row then leaves the board. A negative value shows time since the expected departure and does not confirm whether the vehicle has left.
- The board shows the current track or bus platform when available. Via stops follow the journey order. Selection favors advertised via points, priority interchanges and stops served by several lines.
- At two-sided bus stops the boarding quay determines the direction. At larger bus terminals the board uses route directions where available. For trains and services with unknown directions, it groups departures by the main north–south or east–west direction of onward travel. Several branches can share a direction at junctions.
- The board looks up to seven days ahead. It starts with 48 calls and can request up to 144 when you open the destination filter or service is uneven, with a limit of 24 per line and destination display. The filter lists destinations in those calls for the current direction, including ones beyond the first nine rows. Infrequent services may have fewer than nine matches.

Run `node test-departures.cjs` to check ordering, direction grouping, via stops, countdowns and vehicle matching. Run `node test-favorites.cjs` to check favorite storage, limits and duplicate handling.

## Data and limitations

The **Stops** tab sends the search text to [Entur Geocoder](https://developer.entur.org/pages-geocoder-api/) after a short typing pause. It displays bus and train boards from up to 20 matching locations. If a name is common, add the municipality to narrow the results. Run `node test-stop-search.cjs` to check how search results are matched to transport modes.

The [Norwegian SIRI-VM profile](https://entur.atlassian.net/wiki/spaces/PUBLIC/pages/637370425/) defines MonitoredCall as the previous or current stop. The popup reads StopPointName and VehicleAtStop from that record. The app matches the reported quay to the ordered journey stops. When a usable SIRI match is missing, it can use a GTFS-RT stop ID with stop sequence and status. Ambiguous matches leave neighbouring stops hidden. Next scheduled is a planned call and can be skipped. Stop information follows the live report even during delayed playback. These fields do not indicate passenger stop requests.

With live vehicles active, the map requests [Entur’s SIRI VM and GTFS Realtime feeds](https://developer.entur.no/open-data/realtime) every 15 seconds while visible. Positions older than two minutes expire. Coverage varies by operator. Ruter local bus positions are absent from these feeds, including the Eidsvoll area.

[Entur Journey Planner](https://developer.entur.org/pages-journeyplanner-journeyplanner/) supplies planned geometry, stop locations, timetables and estimated departures. Positions between GPS reports are estimates. The map falls back to straight-line interpolation when route matching fails. A vehicle can stop moving on screen while awaiting another report.

Map tiles and the simplified Norwegian mainland coverage boundary come from [Kartverket](https://www.kartverket.no/). The fallback map uses [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The page embeds [Leaflet](https://leafletjs.com/) and its BSD 2-Clause license.

## Revision history

The first eight commits preserve successive standalone HTML snapshots under the common filename `index.html`. Their order reflects feature development. Commit dates record the import. Revision 9 translates the interface into English and keeps operator and place names as provided by Entur. Revision 10 processes feeds independently and adds adaptive playback. Run `node test-playback.cjs` to check simulated delivery delays, repeated timestamps and outages. Run `node test-speed.cjs` to check speed estimates and route matching.

See [CHANGELOG.md](CHANGELOG.md) for the feature history.
