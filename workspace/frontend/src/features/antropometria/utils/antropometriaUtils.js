// Anchored to REQ-ANT-005, REQ-ANT-006, REQ-ANT-009
import { isoToDmy } from '@/features/progreso-excel/utils/progresoDateUtils'

export function calculateImc(pesoKg, alturaCm) {
  const peso = Number(pesoKg)
  const alturaM = Number(alturaCm) / 100
  if (!Number.isFinite(peso) || !Number.isFinite(alturaM) || peso <= 0 || alturaM <= 0) {
    return null
  }
  return Number((peso / (alturaM * alturaM)).toFixed(1))
}

export function enrichMedicionesWithMetrics(mediciones = []) {
  const sortedAsc = [...(mediciones || [])].sort(
    (a, b) =>
      String(a.fecha_medicion).localeCompare(String(b.fecha_medicion)) ||
      Number(a.id) - Number(b.id)
  )

  const ascendente = sortedAsc.map((item, idx) => {
    const peso = Number(item.peso_kg)
    const altura = Number(item.altura_cm)
    const prevPeso = idx > 0 ? Number(sortedAsc[idx - 1].peso_kg) : null
    const variacion = prevPeso !== null ? Number((peso - prevPeso).toFixed(2)) : null

    return {
      ...item,
      peso_kg: peso,
      altura_cm: altura,
      fecha_label: isoToDmy(item.fecha_medicion) || item.fecha_medicion,
      imc: calculateImc(peso, altura),
      variacion_peso_kg: variacion,
    }
  })

  return {
    ascendente,
    descendente: [...ascendente].reverse(),
  }
}

export function formatVariacionPeso(variacion) {
  if (variacion === null || variacion === undefined) return 'Inicial'
  if (variacion === 0) return '0.0 kg'
  const sign = variacion > 0 ? '+' : ''
  return `${sign}${variacion.toFixed(1)} kg`
}
