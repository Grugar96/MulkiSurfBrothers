# Guest map in Google Maps

`mulki-surf-brothers-guest-map.kml` holds 36 pins in folders: home base, the kayaks, the glowing river, sunset point,
the station, the airport, then 30 places from Mangaluru to Udupi grouped as Beaches, Temples, Heritage, Nature & treks and Food (the same list as `EXPLORE` in `lib/site.js`).
Coordinates are approximate, so drag each pin to the right spot once.

## Make the shared map (5 minutes, with the Surf Brothers Google account)
1. Open https://www.google.com/maps/d/ (Google My Maps) and click **Create a new map**.
2. Name it "Mulki Surf Brothers: Mangaluru to Udupi".
3. In the first layer click **Import**, upload the .kml file.
4. Check the pins (drag any that are off), pick icons and colours if you like.
5. **Share** → turn on "Anyone with the link can view" → copy the link.
6. Paste the link into `GUEST_MAP_URL` in `lib/site.js`. An "Open our map in Google Maps" button
   appears above the places-to-explore cards on the home page.

Guests open the link on their phone and the map shows in the Google Maps app (under Saved → Maps),
with directions to every pin. Send it on WhatsApp after a booking too.
