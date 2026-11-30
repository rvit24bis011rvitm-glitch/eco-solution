# Submission — AirWatch India

## 1. Selected environmental problem

Outdoor air pollution in Indian cities, specifically the routine rise in PM2.5 and PM10 during the winter smog season. In India, the problem is not only high pollution but also the gap between a monitoring-station number and a decision a common person can understand. Many neighbourhoods have no nearby station and no simple way to see which pollutant is driving the risk.

A clear, explainable AQI display helps residents, schools and ward-level staff act on the same number instead of guessing.

## 2. Proposed digital solution

AirWatch India is a small web dashboard that converts six pollutant readings into an Air Quality Index using published CPCB breakpoints. A user picks a demo city, types their own readings, or uploads a CSV; the app validates the values, computes one sub-index per pollutant, takes the maximum as the AQI, and shows the score, colour category, dominant pollutant, health advisory, a sub-index bar chart and a 7-day trend.

Users: residents checking whether to go out, school staff planning outdoor activity, ward/municipal teams reviewing local readings, and students or researchers demonstrating AQI calculation. It runs fully in the browser with no login and no backend.

## 3. Technologies used

| Technology | Reason it is used |
| --- | --- |
| React 18 | Builds the three-step input, processing and output interface as small reusable components. |
| Vite 5 | Gives a fast local dev server and a production build with minimal configuration. |
| Tailwind CSS 3 | Provides responsive, consistent styling without writing a custom CSS framework. |
| Recharts 2 | Renders the sub-index bar chart, 7-day line chart and CSV result chart from the computed data. |
| Vitest 2 | Runs unit tests for the AQI calculation, category boundaries and CSV parsing. |
| ESLint 9 | Checks the JavaScript/JSX source for mistakes before committing. |

AI/ML is **not** used. AQI is a rule-based calculation defined by published concentration breakpoints, so deterministic arithmetic is more transparent and appropriate than a trained model. No accuracy figures are claimed.

## 4. Input data required and sources

| Data | Why needed | Possible source |
| --- | --- | --- |
| PM2.5 and PM10 concentration (µg/m³) | Usually the dominant pollutants; produce two of the six sub-indices. | CPCB monitored data, OpenAQ (API key required), low-cost IoT sensors, or the labelled sample JSON in this repo. |
| NO2, SO2 and O3 concentration (µg/m³) | Complete the set of sub-indices used to find the maximum AQI. | CPCB/OpenAQ station data, IoT sensors, or the labelled sample JSON. |
| CO concentration (mg/m³) | Completes the sub-index set; note the different unit. | CPCB/OpenAQ station data, IoT sensors, or the labelled sample JSON. |
| Date and city/location | Label readings, group uploads and draw the multi-day trend. | User CSV upload, sample JSON in this repo, or CPCB station metadata. |
| CPCB AQI breakpoint and category table | Convert each concentration into a sub-index and assign the AQI category. | CPCB "National Air Quality Index" guidance document (public). |
| Optional weather fields (temperature, wind, humidity) | Future work: explain sudden changes in the trend; not used by the current calculation. | Open-Meteo or other no-key public weather APIs. |

No live public API is called by this prototype. OpenAQ now requires an API key, so the app ships with clearly labelled sample data and accepts user-provided readings instead.

## 5. How the system works

**Input.** The user selects one of the sample cities, enters six readings manually, or uploads/pastes a CSV with the header `city,date,pm25,pm10,no2,so2,co,o3`. Every value must be present, numeric and non-negative; invalid rows are reported rather than silently guessed.

**Processing.** No AI/ML is used. The required data are the six pollutant concentrations plus city and date. Preprocessing parses the CSV/form, checks that CO is in mg/m³ and the other pollutants are in µg/m³, and rejects missing or negative values. The calculation then applies linear interpolation between the CPCB concentration breakpoints for each pollutant to get a sub-index (0–500). Thresholds are the standard AQI bands: 0–50 Good, 51–100 Satisfactory, 101–200 Moderate, 201–300 Poor, 301–400 Very Poor, 401–500 Severe. The AQI is the maximum sub-index, and that pollutant is reported as dominant.

**Output.** The dashboard shows the AQI score and colour band, category, dominant pollutant and advisory; a bar chart of all six sub-indices; a 7-day AQI trend for the selected sample city; and a comparison snapshot across the sample cities. CSV uploads produce a row-by-row table and bar chart instead.

## 6. Expected environmental benefits

1. Earlier detection of PM2.5-dominated high-AQI days, measurable as the number of days an advisory is displayed before the daily peak.
2. Wider local coverage when residents or ward teams supply readings, measurable as the count of unique locations with a computed AQI per week.
3. Less unnecessary outdoor exertion on Poor, Very Poor and Severe days, measurable through advisory views or acknowledgements in a deployed version.
4. Better targeting of local pollution control, measurable as the share of high-AQI days attributed to a clearly identified dominant pollutant.
5. Fewer manual calculation mistakes, measurable as the share of submitted readings that pass validation and produce a reproducible AQI.

## 7. Prototype link

Prototype / repository link: `https://github.com/<YOUR_USERNAME>/eco-solution` ← replace after pushing.

Repo README location: `README.md` at the repository root (locally: `C:\Users\varun\eco-solution\README.md`).
