/**
 * Preguntas de la consulta anonima sobre auxilios y su correspondencia con la
 * tabla "Respuestas Anónimas Auxilios" de Airtable.
 *
 * La consulta es anonima: no se guarda ningun dato de la persona (ni nombre,
 * ni documento, ni IP, ni la hora exacta).
 *
 * `campo` debe coincidir exactamente con el nombre del campo en Airtable, y
 * RESPUESTAS con las opciones de esos campos: son singleSelect y rechazan
 * cualquier valor que no exista como opcion.
 */

export const RESPUESTAS = ['SI', 'NO'] as const;
export type Respuesta = (typeof RESPUESTAS)[number];

export const PREGUNTAS = [
  {
    id: 'p1',
    campo: 'P1 Anulación Auxilio de Terapias',
    texto: '¿Está de acuerdo con la anulación del Auxilio de Terapias?',
  },
  {
    id: 'p2',
    campo: 'P2 Anulación Auxilio de Incapacidades',
    texto: '¿Está de acuerdo con la anulación del Auxilio de Incapacidades?',
  },
  {
    id: 'p3',
    campo: 'P3 Unificación Auxilio de Vivienda y Primera Necesidad',
    texto:
      '¿Está de acuerdo con la unificación del Auxilio de Vivienda con el Auxilio de Primera Necesidad?',
  },
] as const;

export type PreguntaId = (typeof PREGUNTAS)[number]['id'];

/** Nombres de los demas campos de la tabla. */
export const CAMPOS = {
  /** Identificador aleatorio de la fila, sin relacion con quien responde. */
  codigo: 'Código',
  /** Solo el dia, sin hora. */
  fecha: 'Fecha',
} as const;

export interface EncuestaPayload {
  respuestas: Partial<Record<PreguntaId, Respuesta>>;
}

export type EncuestaErrores = Partial<Record<string, string>>;
