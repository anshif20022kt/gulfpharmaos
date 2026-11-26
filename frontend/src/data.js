const sampleShipments = [
  { batch: 'GP-24118', product: 'Insulin (2-8°C)', mode: 'Air', from: 'BOM', fromCity: 'Mumbai', to: 'DXB', toCity: 'Dubai', eta: '28/11/2026', status: 'In Transit', progress: 70, exception: null, temp: 4.2, range: [2, 8] },
  { batch: 'GP-24107', product: 'Vaccines (2-8°C)', mode: 'Sea', from: 'ANR', fromCity: 'Antwerp', to: 'AUH', toCity: 'Abu Dhabi', eta: '02/12/2026', status: 'Booked', progress: 15, exception: 'Delay risk', temp: 5.1, range: [2, 8] },
  { batch: 'GP-24093', product: 'Biologics (2-8°C)', mode: 'Air', from: 'FRA', fromCity: 'Frankfurt', to: 'DXB', toCity: 'Dubai', eta: '26/11/2026', status: 'In Transit', progress: 85, exception: 'Temperature breach', temp: 9.4, range: [2, 8] },
  { batch: 'GP-24081', product: 'Antibiotics (15-25°C)', mode: 'Road', from: 'DXB', fromCity: 'Dubai', to: 'RUH', toCity: 'Riyadh', eta: '27/11/2026', status: 'In Transit', progress: 55, exception: 'Missing documents', temp: 21.3, range: [15, 25] },
  { batch: 'GP-24066', product: 'Oncology drugs (2-8°C)', mode: 'Air', from: 'ZRH', fromCity: 'Zurich', to: 'DXB', toCity: 'Dubai', eta: '24/11/2026', status: 'Delivered', progress: 100, exception: null, temp: 4.8, range: [2, 8] },
]

const sampleNotifications = [
  { id: 1, level: 'critical', text: 'GP-24093: temperature reached 9.4°C (limit 8°C)', read: false },
  { id: 2, level: 'warning', text: 'GP-24107: delay risk detected on Antwerp → Abu Dhabi', read: false },
  { id: 3, level: 'warning', text: 'GP-24081: certificate of origin is missing', read: false },
  { id: 4, level: 'info', text: 'GP-24066 delivered to Dubai warehouse', read: true },
]

// These start as sample data and are replaced by database data when the API answers.
export let shipments = sampleShipments
export let initialNotifications = sampleNotifications
export let dataSource = 'sample'

function fromApi(s) {
  return {
    batch: s.batch,
    product: s.product,
    mode: s.mode,
    from: s.from ?? s.from_code,
    fromCity: s.fromCity ?? s.from_city,
    to: s.to ?? s.to_code,
    toCity: s.toCity ?? s.to_city,
    eta: s.eta,
    status: s.status,
    progress: s.progress,
    exception: s.exception,
    temp: s.temp,
    range: s.range ?? [s.range_min, s.range_max],
  }
}

export async function loadData() {
  try {
    const res = await fetch('/api/shipments')
    if (!res.ok) throw new Error('shipments HTTP ' + res.status)
    const rows = await res.json()
    if (rows.length > 0) {
      shipments = rows.map(fromApi)
      dataSource = 'database'
    }
  } catch (err) {
    console.warn('Using sample shipments:', err.message)
  }

  try {
    const res = await fetch('/api/notifications')
    if (!res.ok) throw new Error('notifications HTTP ' + res.status)
    const rows = await res.json()
    if (rows.length > 0) initialNotifications = rows
  } catch (err) {
    console.warn('Using sample notifications:', err.message)
  }
}
