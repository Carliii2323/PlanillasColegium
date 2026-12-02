import { CONFIG } from '../config'
import type { Celda, HojaLeida } from './excel'
import { limpiarEspacios, normalizar } from './texto'

// Del informe Cloud (planilla docente) solo se usa la columna "REC Calificación final"
// (CONFIG.columnaGlobalCloud), que es la Calificación Global. Sus cálculos no se usan:
// los promedios los hace siempre esta app.

export interface FilaCloud {
  nombre: string
  nota: Celda
}

/** Una hoja del informe que tiene la columna de la Global. */
export interface TablaCloud {
  hoja: string
  /** Nombre de la columna tal como está en el informe. */
  columna: string
  filas: FilaCloud[]
}

export interface InformeCloud {
  archivo: string
  tablas: TablaCloud[]
}

const COLUMNAS_NOMBRE = new Set([
  'estudiante',
  'estudiantes',
  'alumno',
  'alumnos',
  'alumno a',
  'apellido y nombre',
  'apellido y nombres',
  'apellidos y nombres',
  'nombre y apellido',
  'nombres y apellidos',
  'nombre completo',
])

/** Columna con el nombre completo, o el par Apellido + Nombre. */
function columnasNombre(encabezados: string[]): number[] | null {
  const completo = encabezados.findIndex((e) => COLUMNAS_NOMBRE.has(e))
  if (completo >= 0) return [completo]
  const apellido = encabezados.findIndex((e) => /^apellidos?$/.test(e))
  const nombre = encabezados.findIndex((e) => /^nombres?$/.test(e))
  return apellido >= 0 && nombre >= 0 ? [apellido, nombre] : null
}

/** Columnas de la Global: la de CONFIG.columnaGlobalCloud; si no está, alguna "Recuperatorio". */
function columnasGlobal(encabezados: string[]): number[] {
  const exacta = normalizar(CONFIG.columnaGlobalCloud)
  const iguales = encabezados.flatMap((e, j) => (e === exacta ? [j] : []))
  return iguales.length > 0 ? iguales : encabezados.flatMap((e, j) => (/\brecuperatorio/.test(e) ? [j] : []))
}

/** Devuelve la tabla, un texto con el problema, o null si la hoja no tiene la columna de la Global. */
function leerTabla(hoja: HojaLeida): TablaCloud | string | null {
  for (let i = 0; i < Math.min(hoja.filas.length, 25); i++) {
    const encabezados = hoja.filas[i].map(normalizar)
    const global = columnasGlobal(encabezados)
    if (global.length === 0) continue
    if (global.length > 1) {
      const nombres = global.map((j) => limpiarEspacios(hoja.filas[i][j])).join(', ')
      return `la hoja "${hoja.hoja}" tiene varias columnas posibles para la Global (${nombres}) y no se sabe cuál usar`
    }
    const columna = limpiarEspacios(hoja.filas[i][global[0]])
    const nombre = columnasNombre(encabezados)
    if (!nombre) return `la hoja "${hoja.hoja}" tiene la columna ${columna}, pero no una con los nombres de los estudiantes`

    const filas = hoja.filas.slice(i + 1).flatMap((fila) => {
      const texto = limpiarEspacios(nombre.map((j) => limpiarEspacios(fila[j])).join(' '))
      return texto ? [{ nombre: texto, nota: fila[global[0]] }] : []
    })
    return { hoja: hoja.hoja, columna, filas }
  }
  return null
}

/** Lee el informe Cloud. Devuelve un texto con el motivo si no encuentra la columna de la Global. */
export function leerInformeCloud(archivo: string, hojas: HojaLeida[]): InformeCloud | string {
  const tablas: TablaCloud[] = []
  const problemas: string[] = []
  for (const hoja of hojas) {
    const resultado = leerTabla(hoja)
    if (typeof resultado === 'string') problemas.push(resultado)
    else if (resultado) tablas.push(resultado)
  }
  if (tablas.length > 0) return { archivo, tablas }
  return problemas[0] ?? `no tiene ninguna columna llamada "${CONFIG.columnaGlobalCloud}"`
}
