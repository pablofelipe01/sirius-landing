import {
  PREGUNTAS,
  RESPUESTAS,
  type EncuestaErrores,
  type EncuestaPayload,
  type PreguntaId,
  type Respuesta,
} from './config';

export interface EncuestaValida {
  respuestas: Record<PreguntaId, Respuesta>;
}

export function validarEncuesta(
  payload: Partial<EncuestaPayload> | null
): { ok: true; datos: EncuestaValida } | { ok: false; errores: EncuestaErrores } {
  const errores: EncuestaErrores = {};
  const respuestas = {} as EncuestaValida['respuestas'];

  for (const pregunta of PREGUNTAS) {
    const valor = payload?.respuestas?.[pregunta.id];
    if (!valor || !RESPUESTAS.includes(valor)) {
      errores[pregunta.id] = 'Marque SI o NO';
      continue;
    }
    respuestas[pregunta.id] = valor;
  }

  if (Object.keys(errores).length > 0) return { ok: false, errores };

  return { ok: true, datos: { respuestas } };
}
