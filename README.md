## Weather Now — Frontend Mentor Weather App

This project implements the Weather App challenge using Open‑Meteo. It includes a search, current conditions card, 7‑day forecast, and hourly forecast with Metric/Imperial unit toggles.

### Preview

Refer to `preview.jpg` for the target design. The UI here is built with semantic HTML, modern CSS, and vanilla JS.

### Features

- Search for a place using Open‑Meteo Geocoding
- Current weather: temperature, icon, date, humidity, wind, precipitation
- 7‑day forecast with highs/lows and icons
- Hourly forecast for the selected day
- Units menu: quick switch Metric/Imperial or pick specific units for temperature, wind, and precipitation
- Responsive layout matching the supplied preview

### Tech

- HTML/CSS (CSS variables, responsive grid)
- Vanilla JavaScript (fetch, DOM updates)
- Local fonts from `./assets/fonts` and icons/images from `./assets/images`

### File structure

- `index.html` — markup and references to assets and `script.js`
- `style.css` — styles using colors from `style-guide.md`
- `script.js` — fetches data, parses JSON, and updates the DOM
- `assets/` — provided images and fonts

### How to run

This is a static site.

1. Open `index.html` in a modern browser, or
2. Serve locally (recommended for CORS-friendly fetch):

```bash
# using Python 3
python3 -m http.server 5173
# then open http://localhost:5173 in your browser
```

### API

- Geocoding: https://geocoding-api.open-meteo.com/v1/search
- Forecast: https://api.open-meteo.com/v1/forecast

No API keys are required.

### Accessibility

- Semantic headings and labels
- Focusable controls, ARIA for menus, and polite live regions

### Credits

Challenge by [Frontend Mentor](https://www.frontendmentor.io?ref=challenge). Icons and background images are used from `./assets/images` with file names referenced correctly in the code.

The more specific you are with your questions the more likely it is that another member of the community will give you feedback.

## Got feedback for us?

We love receiving feedback! We're always looking to improve our challenges and our platform. So if you have anything you'd like to mention, please email hi[at]frontendmentor[dot]io.

This challenge is completely free. Please share it with anyone who will find it useful for practice.

**Have fun building!** 🚀
