# AirWatch India

**Turn raw pollutant readings into a clear AQI score, category and advisory — through a visible Input → Processing → Output flow.**

## Problem

Outdoor air pollution in Indian cities, especially the winter rise in PM2.5 and PM10. Monitoring-station numbers are hard for most people to interpret, and many neighbourhoods have no nearby station. A transparent, explainable AQI display is a small but practical first step toward acting on the data.

## Solution

AirWatch India is a browser-only prototype. It accepts six pollutant readings from a clearly labelled sample file, manual entry, or a CSV upload; validates them; interpolates CPCB sub-indices; and displays the AQI, category, dominant pollutant, health advisory, sub-index bar chart and a 7-day trend. No login, server or API key is required.

**No AI/ML is used.** The calculation is deterministic arithmetic over published CPCB breakpoints, which is more honest and auditable for this task than a trained model.

## Tech stack

- React 18 + Vite 5 (UI and dev server / build)
- Tailwind CSS 3 (responsive styling)
- Recharts 2 (charts)
- Vitest 2 (unit tests)
- ESLint 9 (linting)

## Setup on Windows

1. Install Node.js 20 or newer from <https://nodejs.org/>.
2. Open PowerShell in this folder:
   ```powershell
   cd C:\Users\varun\eco-solution
   ```
3. Check the toolchain:
   ```powershell
   node --version
   npm --version
   ```
4. Install dependencies (first of the two run commands):
   ```powershell
   npm install
   ```

## How to run

Second command:

```powershell
npm run dev
```

Then open <http://localhost:5173> in a browser.

Use the three tabs in the Input panel:

- **Sample city** — pick a demo city and inspect its latest readings and 7-day trend.
- **Manual entry** — type PM2.5, PM10, NO2, SO2, CO and O3 values; CO is in mg/m³, the rest are in µg/m³.
- **CSV upload** — upload or paste rows with the header `city,date,pm25,pm10,no2,so2,co,o3`.

Press **Run AQI analysis** to watch the Processing stage and then the Output results.

Other scripts:

```powershell
npm run lint
npm test
npm run build
npm run preview
```

## Data note

`src/data/sample-aqi.json` contains hand-written illustrative values. It is labelled as sample data in the file, in the UI and in the submission. This prototype does not call a live API: OpenAQ requires an API key, and no key-free source is reliable enough to ship in this demo.

## Screenshots (placeholder)

- `docs/screenshots/01-input-processing-output.png` — full three-step flow on a sample city.
- `docs/screenshots/02-aqi-output.png` — AQI score card, sub-index chart and 7-day trend.
- `docs/screenshots/03-csv-upload.png` — CSV mode with a results table.

Screenshots will be added after the first hosted demo is available.

## Project structure

```text
index.html
src/
  App.jsx                     workflow state and layout
  main.jsx                    React entry point
  index.css                   Tailwind entry point
  components/InputPanel.jsx   sample, manual and CSV input
  components/ProcessingPanel.jsx  visible processing stages
  components/OutputPanel.jsx  score, charts and upload table
  lib/aqi.js                  CPCB breakpoint interpolation and categories
  lib/csv.js                  small CSV reader
  lib/aqi.test.js             unit tests
  data/sample-aqi.json        labelled sample data
SUBMISSION.md                 hackathon form write-up, sections 1-7
ARCHITECTURE.md               Mermaid diagrams
```

## Limitations / future scope

- Uses simplified linear interpolation of CPCB breakpoints; official reporting uses defined rounding and averaging rules. Not for regulatory use.
- Sample values are illustrative, not measured; live ingestion would need CPCB/OpenAQ access and an API key.
- The CSV reader is intentionally simple: it splits on commas and does not handle quoted commas or complex encodings. It shows at most 50 rows.
- No map yet; the city snapshot is a colour-coded list. A future version could plot stations on a Bhuvan/OSM base map.
- No persistence, accounts, alert subscriptions or push notifications.
- No weather adjustment, source apportionment or machine learning: all outputs follow directly from the input values and the published rule table.
