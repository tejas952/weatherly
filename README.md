# Weatherly

A clean weather dashboard built with vanilla JavaScript and the free [Open-Meteo](https://open-meteo.com/) API — no API key, no backend, no build step.

## Features

- 🔎 City search with geocoding, plus "use my location" via browser geolocation
- 🌡️ Current conditions: temperature, feels-like, humidity, wind, rain chance
- 📅 7-day forecast with visual temperature bars
- 🔁 °C / °F toggle (remembered between visits)
- 🕘 Recent searches saved locally
- ⚠️ Graceful loading and error states

## Run locally

```bash
python3 -m http.server 8000
# visit http://localhost:8000
```

An internet connection is required for live weather data. Opening `index.html` directly may block geolocation in some browsers.

## API

- Geocoding: `geocoding-api.open-meteo.com/v1/search`
- Forecast: `api.open-meteo.com/v1/forecast`

## License

MIT © Tejas Garad
