import { describe, expect, it } from 'vitest'
import { buildTrend, computeAqi, getCategory } from './aqi.js'
import { parseCsv } from './csv.js'

describe('computeAqi', () => {
  it('returns Good for all-zero readings', () => {
    const result = computeAqi({ pm25: 0, pm10: 0, no2: 0, so2: 0, co: 0, o3: 0 })
    expect(result.valid).toBe(true)
    expect(result.aqi).toBe(0)
    expect(result.category.label).toBe('Good')
  })

  it('uses linear interpolation and reports the dominant pollutant', () => {
    const result = computeAqi({ pm25: 155, pm10: 50, no2: 40, so2: 40, co: 1, o3: 50 })
    expect(result.valid).toBe(true)
    expect(result.subIndices[0].subIndex).toBe(327)
    expect(result.aqi).toBe(327)
    expect(result.dominant).toBe('PM2.5')
    expect(result.category.label).toBe('Very Poor')
  })

  it('flags incomplete or invalid readings instead of guessing', () => {
    const result = computeAqi({ pm25: 'abc', pm10: -3 })
    expect(result.valid).toBe(false)
    expect(result.aqi).toBeNull()
    expect(result.errors).toHaveLength(6)
  })
})

describe('getCategory', () => {
  it('maps boundary values to the published bands', () => {
    expect(getCategory(50).label).toBe('Good')
    expect(getCategory(51).label).toBe('Satisfactory')
    expect(getCategory(200).label).toBe('Moderate')
    expect(getCategory(201).label).toBe('Poor')
    expect(getCategory(301).label).toBe('Very Poor')
    expect(getCategory(401).label).toBe('Severe')
  })
})

describe('buildTrend', () => {
  it('keeps dates and computes one AQI per day', () => {
    const trend = buildTrend([
      { date: '2026-11-29', pm25: 20, pm10: 30, no2: 20, so2: 10, co: 0.5, o3: 20 },
      { date: '2026-11-30', pm25: 80, pm10: 100, no2: 50, so2: 20, co: 1.0, o3: 40 },
    ])
    expect(trend.map((item) => item.date)).toEqual(['2026-11-29', '2026-11-30'])
    expect(trend[0].aqi).toBeLessThan(trend[1].aqi)
  })
})

describe('parseCsv', () => {
  it('reads a header row and computes AQI for valid rows', () => {
    const parsed = parseCsv(
      'city,date,pm25,pm10,no2,so2,co,o3\nDelhi,2026-11-30,155,258,78,27,2.0,47\nBad,2026-11-30,,,78,27,2.0,47',
    )
    expect(parsed.rows).toHaveLength(1)
    expect(parsed.rows[0].city).toBe('Delhi')
    expect(parsed.rows[0].aqi).toBeGreaterThan(0)
    expect(parsed.errors).toHaveLength(1)
  })
})
