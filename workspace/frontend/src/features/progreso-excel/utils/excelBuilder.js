// Anchored to REQ-PRG-008, REQ-PRG-009, REQ-PRG-010, REQ-PRG-011, REQ-PRG-012, REQ-ANT-008
import * as XLSX from 'xlsx'
import {
  createDefaultColumnsSelection,
  createDefaultSheetsSelection,
} from './excelColumnsConfig'
import {
  calculateEdadFromBirthDate,
  buildFichaSheetRows,
  buildRutinasSheetRows,
  buildHistorialSheetRows,
  buildAntropometriaSheetRows,
} from './excelRowProjectors'

export {
  calculateEdadFromBirthDate,
  buildFichaSheetRows,
  buildRutinasSheetRows,
  buildHistorialSheetRows,
  buildAntropometriaSheetRows,
}

export function buildExcelFileName(alumno, dateIso = new Date().toISOString().slice(0, 10)) {
  const rawName = alumno ? `${alumno.nombre || ''}_${alumno.apellido || ''}` : 'Alumno'
  const cleanName = rawName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '')
  return `Pirro_Alumno_${cleanName || 'Reporte'}_${dateIso}.xlsx`
}

function appendSheetIfEnabled(wb, enabled, rows, emptyMsg, sheetName) {
  if (enabled === false) return
  const ws = XLSX.utils.json_to_sheet(rows.length > 0 ? rows : [{ Info: emptyMsg }])
  XLSX.utils.book_append_sheet(wb, ws, sheetName)
}

export function buildAlumnoWorkbook({
  alumno,
  rutinas,
  historial,
  mediciones = [],
  columnsSelection,
  sheetsSelection,
}) {
  const selection = columnsSelection || createDefaultColumnsSelection()
  const activeSheets = sheetsSelection || createDefaultSheetsSelection()
  const wb = XLSX.utils.book_new()

  appendSheetIfEnabled(wb, activeSheets.ficha, buildFichaSheetRows(alumno, selection.ficha), 'Sin datos de ficha', 'Ficha del Alumno')
  appendSheetIfEnabled(wb, activeSheets.rutinas, buildRutinasSheetRows(rutinas, selection.rutinas), 'Sin rutinas activas registradas', 'Rutinas Semanales')
  appendSheetIfEnabled(wb, activeSheets.historial, buildHistorialSheetRows(historial, selection.historial), 'Sin entrenamientos registrados', 'Historial de Entrenamientos')
  appendSheetIfEnabled(wb, activeSheets.antropometria, buildAntropometriaSheetRows(mediciones, selection.antropometria), 'Sin mediciones antropométricas registradas', 'Historial Antropométrico')

  return wb
}

export function exportAlumnoWorkbookToXlsx({
  alumno,
  rutinas,
  historial,
  mediciones = [],
  columnsSelection,
  sheetsSelection,
  dateIso,
  writer = XLSX.writeFile,
}) {
  const wb = buildAlumnoWorkbook({
    alumno,
    rutinas,
    historial,
    mediciones,
    columnsSelection,
    sheetsSelection,
  })
  const fileName = buildExcelFileName(alumno, dateIso)
  if (typeof window !== 'undefined' && !import.meta.env?.VITEST) {
    writer(wb, fileName)
  }
  return { ok: true, fileName, sheetNames: wb.SheetNames, workbook: wb }
}
