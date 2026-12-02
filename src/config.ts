// Datos fijos de la planilla. Cambiá acá los textos sin tocar el resto del código.
export const CONFIG = {
  tituloPlanilla: 'Planilla de Seguimiento',

  /** Solo entran estudiantes con este estado; el resto se excluye. */
  estadoIncluido: 'Activo',

  /** Nota mínima para aprobar. Si la Calificación final no llega, o falta alguna nota, va en blanco. */
  notaAprobacion: 7,

  /**
   * Redondeo del Promedio de cuatrimestre y de la Calificación final (antes de ver si aprueba).
   * 'ninguno': como Colegium (6,75 queda 6,75). 'entero': 6,75 -> 7. 'medio': al medio punto, 6,75 -> 7 y 6,6 -> 6,5.
   */
  redondeo: 'ninguno' as 'ninguno' | 'entero' | 'medio',

  /** Columna del informe Cloud de la que sale la Calificación Global (no importan mayúsculas ni tildes). */
  columnaGlobalCloud: 'REC Calificación final',

  /** Tamaño de hoja del PDF (siempre apaisado). */
  tamanoHoja: 'A4' as 'A4' | 'LETTER' | 'LEGAL',

  /** Gris de las filas alternadas, igual al formato. */
  colorFilaGris: '#E0E0E0',

  textos: {
    notasDefinitivas: 'Notas Definitivas',
    periodo: (numero: number) => `Periodo ${numero}`,
    promedioCuatrimestre: 'Promedio de cuatrimestre',
    calificacionGlobal: 'Calificación Global',
    fechaImpresion: 'Fecha de Impresión',
    firma: 'Firma Docente: ___________________________',
  },
} as const
