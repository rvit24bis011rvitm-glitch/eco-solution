import { computeAqi } from './aqi.js'

const KEY_MAP = {
  pm25: 'pm25',
  'pm2.5': 'pm25',
  pm10: 'pm10',
  no2: 'no2',
  so2: 'so2',
  co: 'co',
  o3: 'o3',
  city: 'city',
  location: 'city',
  date: 'date',
}

export function parseCsv(text) {
  const lines = String(text ?? '')
    .trim()
    .split(/\r?\n/)
    .filter((line) => line.trim().length > 0)

  if (lines.length < 2) {
    return { rows: [], errors: ['CSV needs a header row and at least one data row.'] }
  }

  const headers = lines[0].split(',').map((header) => header.trim().toLowerCase().replace(/\s+/g, ''))
  const rows = []
  const errors = []

  lines.slice(1, 51).forEach((line, index) => {
    const cells = line.split(',').map((cell) => cell.trim())
    const reading = {}

    headers.forEach((header, position) => {
      const key = KEY_MAP[header]
      if (key) reading[key] = cells[position]
    })

    const result = computeAqi(reading)

    if (!result.valid) {
      errors.push(`Row ${index + 2}: ${result.errors.join('; ')}`)
      return
    }

    rows.push({
      id: `${index + 2}`,
      city: reading.city || `Row ${index + 2}`,
      date: reading.date || '—',
      aqi: result.aqi,
      category: result.category.label,
      dominant: result.dominant,
    })
  })

  if (lines.length > 51) {
    errors.push('Only the first 50 data rows are shown in this prototype.')
  }

  return { rows, errors }
}
