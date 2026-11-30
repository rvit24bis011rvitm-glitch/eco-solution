export const POLLUTANTS = [
  {
    key: 'pm25',
    label: 'PM2.5',
    unit: 'µg/m³',
    bands: [
      [0, 30, 0, 50],
      [30, 60, 50, 100],
      [60, 90, 100, 200],
      [90, 120, 200, 300],
      [120, 250, 300, 400],
      [250, 500, 400, 500],
    ],
  },
  {
    key: 'pm10',
    label: 'PM10',
    unit: 'µg/m³',
    bands: [
      [0, 50, 0, 50],
      [50, 100, 50, 100],
      [100, 250, 100, 200],
      [250, 350, 200, 300],
      [350, 430, 300, 400],
      [430, 600, 400, 500],
    ],
  },
  {
    key: 'no2',
    label: 'NO₂',
    unit: 'µg/m³',
    bands: [
      [0, 40, 0, 50],
      [40, 80, 50, 100],
      [80, 180, 100, 200],
      [180, 280, 200, 300],
      [280, 400, 300, 400],
      [400, 600, 400, 500],
    ],
  },
  {
    key: 'so2',
    label: 'SO₂',
    unit: 'µg/m³',
    bands: [
      [0, 40, 0, 50],
      [40, 80, 50, 100],
      [80, 380, 100, 200],
      [380, 800, 200, 300],
      [800, 1600, 300, 400],
      [1600, 2400, 400, 500],
    ],
  },
  {
    key: 'co',
    label: 'CO',
    unit: 'mg/m³',
    bands: [
      [0, 1, 0, 50],
      [1, 2, 50, 100],
      [2, 10, 100, 200],
      [10, 17, 200, 300],
      [17, 34, 300, 400],
      [34, 50, 400, 500],
    ],
  },
  {
    key: 'o3',
    label: 'O₃',
    unit: 'µg/m³',
    bands: [
      [0, 50, 0, 50],
      [50, 100, 50, 100],
      [100, 168, 100, 200],
      [168, 208, 200, 300],
      [208, 748, 300, 400],
      [748, 1000, 400, 500],
    ],
  },
]

export const AQI_CATEGORIES = [
  {
    max: 50,
    label: 'Good',
    hex: '#22c55e',
    advice: 'Air quality is acceptable. Normal outdoor activity is fine.',
  },
  {
    max: 100,
    label: 'Satisfactory',
    hex: '#eab308',
    advice: 'Acceptable for most people. Very sensitive groups can reduce very long outdoor exertion.',
  },
  {
    max: 200,
    label: 'Moderate',
    hex: '#f97316',
    advice: 'Sensitive groups should reduce prolonged outdoor exertion. Others can continue as usual.',
  },
  {
    max: 300,
    label: 'Poor',
    hex: '#ef4444',
    advice: 'Everyone should reduce prolonged outdoor exertion; sensitive groups should stay indoors.',
  },
  {
    max: 400,
    label: 'Very Poor',
    hex: '#c084fc',
    advice: 'Avoid outdoor exertion. Use a well-fitted mask if you must go out and run indoor filtration.',
  },
  {
    max: 500,
    label: 'Severe',
    hex: '#f43f5e',
    advice: 'Stay indoors, avoid outdoor activity, and follow official health advisories.',
  },
]

export function getCategory(aqi) {
  return AQI_CATEGORIES.find((item) => aqi <= item.max) ?? AQI_CATEGORIES[AQI_CATEGORIES.length - 1]
}

export function subIndex(value, bands) {
  if (!Number.isFinite(value) || value < 0) return null

  for (const [concentrationLow, concentrationHigh, aqiLow, aqiHigh] of bands) {
    if (value <= concentrationHigh) {
      const fraction = (value - concentrationLow) / (concentrationHigh - concentrationLow)
      return Math.min(500, Math.max(0, Math.round(aqiLow + fraction * (aqiHigh - aqiLow))))
    }
  }

  return 500
}

function toNumber(raw) {
  if (raw === '' || raw === null || raw === undefined) return null
  const value = typeof raw === 'number' ? raw : Number(raw)
  return Number.isFinite(value) && value >= 0 ? value : null
}

export function computeAqi(reading = {}) {
  const errors = []

  const subIndices = POLLUTANTS.map((pollutant) => {
    const value = toNumber(reading[pollutant.key])

    if (value === null) {
      errors.push(`${pollutant.label} needs a non-negative number`)
      return { ...pollutant, value: null, subIndex: null }
    }

    return { ...pollutant, value, subIndex: subIndex(value, pollutant.bands) }
  })

  const valid = errors.length === 0
  const aqi = valid ? Math.max(...subIndices.map((item) => item.subIndex)) : null
  const dominant = valid
    ? subIndices.reduce((top, item) => (item.subIndex > top.subIndex ? item : top)).label
    : null

  return {
    aqi,
    dominant,
    category: valid ? getCategory(aqi) : null,
    subIndices,
    valid,
    errors,
  }
}

export function buildTrend(readings = []) {
  return readings.map((reading) => {
    const result = computeAqi(reading)
    return {
      date: reading.date ?? '',
      aqi: result.aqi,
      label: result.category?.label ?? 'Unknown',
    }
  })
}
