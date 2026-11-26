export function matchesFilter(s, key) {
  if (!key) return true
  if (['Booked', 'In Transit', 'Delivered'].includes(key)) return s.status === key
  if (key === 'Out of temperature range') return s.temp < s.range[0] || s.temp > s.range[1]
  return s.exception === key
}
