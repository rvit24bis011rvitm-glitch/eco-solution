# Architecture — AirWatch India

This prototype is intentionally browser-only: there is no server, database or trained model. All computation happens in pure JavaScript functions in `src/lib/aqi.js` and `src/lib/csv.js`.

## Full system flowchart

```mermaid
flowchart LR
    subgraph Sources["Data sources"]
        S1["CPCB / OpenAQ station readings<br/>future integration, needs API key"]
        S2["Low-cost IoT sensors<br/>future integration"]
        S3["Citizen or ward CSV upload"]
        S4["sample-aqi.json<br/>clearly labelled sample data"]
        S5["CPCB AQI breakpoints<br/>published rule table"]
    end

    subgraph Ingestion["Ingestion in the browser"]
        I1["City selector and sample loader"]
        I2["Manual entry form"]
        I3["CSV parser and file reader"]
        I4["Validation: complete, numeric, non-negative"]
    end

    subgraph Processing["Processing in pure JavaScript"]
        P1["Unit check: CO in mg/m3, others in ug/m3"]
        P2["Linear interpolation of each pollutant sub-index"]
        P3["AQI equals maximum sub-index"]
        P4["Category, dominant pollutant, health advisory"]
        P5["7-day trend and city comparison"]
    end

    subgraph Output["Output and dashboard"]
        O1["AQI score card with colour band"]
        O2["Sub-index bar chart"]
        O3["Trend line chart or CSV result table"]
        O4["Sample city snapshot"]
    end

    U["Residents, schools, ward staff"]

    S1 --> I3
    S2 --> I3
    S3 --> I3
    S4 --> I1
    I1 --> I4
    I2 --> I4
    I3 --> I4
    I4 --> P1
    S5 --> P2
    P1 --> P2
    P2 --> P3
    P3 --> P4
    P3 --> P5
    P4 --> O1
    P4 --> O2
    P5 --> O3
    P5 --> O4
    O1 --> U
    O2 --> U
    O3 --> U
    O4 --> U
```

## Main user flow (sequence)

```mermaid
sequenceDiagram
    actor User
    participant UI as React dashboard
    participant Ingest as InputPanel and parseCsv
    participant Calc as aqi.js
    participant View as OutputPanel and Recharts

    User->>UI: Open dashboard
    UI->>User: Show sample-data badge and Input / Processing / Output steps
    User->>Ingest: Select sample city, type readings, or upload CSV
    Ingest->>Ingest: Validate six pollutant values
    User->>UI: Click "Run AQI analysis"
    UI->>UI: Show Processing stage and pipeline steps
    UI->>Calc: computeAqi(reading)
    Calc->>Calc: Interpolate sub-indices, take max, map category and advisory
    Calc-->>UI: aqi, category, dominant pollutant, sub-indices
    UI->>View: Render score, advisory and charts
    View-->>User: AQI result and 7-day trend
```

## Diagram export

No Mermaid CLI or diagram exporter is installed in this environment, so the diagrams are kept as Mermaid source in this file. GitHub renders both diagrams directly in the README/markdown view.
