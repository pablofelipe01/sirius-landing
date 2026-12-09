/**
 * Guarda las respuestas de la consulta anonima sobre auxilios en Airtable.
 *
 * Base, tabla y API key salen del entorno. Cada fila lleva solo las tres
 * respuestas, un codigo aleatorio y el dia (sin hora): nada que permita saber
 * quien respondio.
 */

import { randomUUID } from 'node:crypto';
import { isMissingEnvError, requireEnvVars } from '../env';
import { CAMPOS, PREGUNTAS } from './config';
import type { EncuestaValida } from './validation';

const AIRTABLE_API = 'https://api.airtable.com/v0';

const ENV_BASE_ID = 'AIRTABLE_BASE_ID_ENCUESTA_AUXILIOS';
const ENV_TABLE_ID = 'AIRTABLE_TABLE_ENCUESTA_AUXILIOS';
const ENV_API_KEY = 'API_KEY_AIRTABLE_ENCUESTA_PATRICIA_SIERRA';

class EncuestaConfigError extends Error {
  readonly variables: string[];

  constructor(variables: string[]) {
    super(`Falta configurar en el entorno: ${variables.join(', ')}`);
    this.name = 'EncuestaConfigError';
    this.variables = variables;
  }
}

export function isEncuestaConfigError(error: unknown): error is EncuestaConfigError {
  return error instanceof EncuestaConfigError;
}

function getConfig() {
  try {
    const env = requireEnvVars([ENV_BASE_ID, ENV_TABLE_ID, ENV_API_KEY] as const);
    return { baseId: env[ENV_BASE_ID], tableId: env[ENV_TABLE_ID], apiKey: env[ENV_API_KEY] };
  } catch (error) {
    if (isMissingEnvError(error)) throw new EncuestaConfigError(error.variables);
    throw error;
  }
}

/** Dia actual en Bogota, en formato YYYY-MM-DD. */
function hoyEnBogota() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(new Date());
}

export async function registrarRespuesta(datos: EncuestaValida) {
  const { baseId, tableId, apiKey } = getConfig();

  const fields: Record<string, string> = {
    [CAMPOS.codigo]: randomUUID().slice(0, 8).toUpperCase(),
    [CAMPOS.fecha]: hoyEnBogota(),
  };
  for (const pregunta of PREGUNTAS) fields[pregunta.campo] = datos.respuestas[pregunta.id];

  const response = await fetch(`${AIRTABLE_API}/${baseId}/${tableId}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ records: [{ fields }] }),
    cache: 'no-store',
  });

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    const message = data?.error?.message || data?.error || `Airtable respondio ${response.status}`;
    throw new Error(typeof message === 'string' ? message : JSON.stringify(message));
  }
}
