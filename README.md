# Lähi for the web

Find a nearby pharmacy in the Helsinki region using your current location or one of three railway stations. The list is ordered by great-circle distance. A north-up diagram shows the bearing and relative distance of each result.

![Pharmacy results near Helsinki Central Station](docs/finder.png)

## Run locally

From the repository root, run the following command and open [the local app](http://localhost:8000).

```sh
python3 -m http.server 8000 --directory app
```

The app uses HTML, CSS and JavaScript with no build step or API key. Browser geolocation requires HTTPS or localhost.

## Try it

Select Espoo Centre Station to change the search origin. To check a precise match, use browser location emulation at latitude 60.1712 and longitude 24.941828. Select **Use my location** and Steissin Apteekki appears first at 0 m.

## Directory and coverage

The bundled directory contains 149 pharmacy listings from the City of Helsinki Service Map, retrieved on 2 December 2026. It covers Helsinki and surrounding municipalities. The app searches within 25 km of the selected point and returns up to five results. A listing shows proximity only. Opening hours and stock can change.

The source is service 57 in the [Helsinki Service Map API](https://api.hel.fi/servicemap/v2/unit/?service=57). The extract keeps the Finnish names, addresses, municipalities and coordinates. It omits two HUS units that dispense medicines for specific treatments. The snapshot is distributed under [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/).

The initial list uses Helsinki Central Station. Device location is requested only after a tap, and ranking happens locally. Directions open an external map with the selected pharmacy as the destination.
