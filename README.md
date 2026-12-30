# Gatsby plugin Web vitals

<a href="https://github.com/drylikov/Gatsby_plugin_web_vitals/actions/workflows/ci.yml"><img src="https://github.com/drylikov/Gatsby_plugin_web_vitals/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
<a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="License: MIT"></a>


Gatsby plugin for sending [Core Web Vitals](https://web.dev/articles/vitals) metrics (`CLS`, `FID`, `FCP`, `LCP`, `TTFB`) to Google Analytics.


> **Note:** This plugin targets `web-vitals@^0.2.1` and sends events to the legacy Google Analytics Measurement Protocol (`https://www.google-analytics.com/collect?v=1`).

## Install

```bash
npm install gatsby_plugin_web_vitals
```

Or with Yarn:

```bash
yarn add gatsby_plugin_web_vitals
```

## Usage

Add the plugin to your `gatsby-config.js`:

```javascript
module.exports = {
  plugins: [
    {
      resolve: "gatsby_plugin_web_vitals",
      options: {
        // Required: without a trackingId no metrics are sent.
        trackingId: "YOUR_GOOGLE_ANALYTICS_TRACKING_ID",
        // Metrics to track and send to Google Analytics.
        metrics: ["FID", "TTFB", "LCP", "CLS", "FCP"],
        // Event category in Google Analytics.
        eventCategory: "Web Vitals",
        // Track metrics while running `gatsby develop`.
        includeInDevelopment: false,
        // Log collected payloads and request URLs to the browser console.
        debug: false,
      },
    },
  ],
};
```

## Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `trackingId` | `string` | `undefined` | **Required.** Google Analytics Tracking ID (`tid`). If omitted, the plugin returns `null`. |
| `metrics` | `string[]` | `["FID", "TTFB", "LCP", "CLS", "FCP"]` | List of Web Vitals metrics to report. |
| `eventCategory` | `string` | `"Web Vitals"` | Event category (`ec`) sent to Google Analytics. |
| `includeInDevelopment` | `boolean` | `false` | When `false`, metrics are only tracked when `NODE_ENV === "production"`. |
| `debug` | `boolean` | `false` | Prints formatted metric payloads and full request URLs to the console. |

## How It Works

- Runs in Gatsby's browser lifecycle (`onClientEntry`).
- Persists an anonymous client ID in `localStorage` under `ga:user` with SSR and storage-error guards.
- Rounds metric values to integers (`CLS` is multiplied by `1000` before rounding; `TTFB` subtracts `requestStart` when entry timing is available).
- Sends events via `navigator.sendBeacon`, falling back to `fetch(..., { method: "POST", keepalive: true })`.

## Scripts

```bash
npm run build   # Compile src/ into the package root with Babel
npm run watch   # Rebuild automatically on file changes
```

## License

[MIT](./LICENSE) © [Denis Rylikov](https://github.com/drylikov)
