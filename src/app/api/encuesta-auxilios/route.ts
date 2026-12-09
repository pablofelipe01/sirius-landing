import { NextRequest, NextResponse } from 'next/server';
import { isEncuestaConfigError, registrarRespuesta } from '@/lib/encuesta-auxilios/airtable';
import type { EncuestaPayload } from '@/lib/encuesta-auxilios/config';
import { validarEncuesta } from '@/lib/encuesta-auxilios/validation';

/** Consulta anonima: aqui no se lee ni se guarda nada de quien responde (ni la IP). */
export async function POST(request: NextRequest) {
  let payload: Partial<EncuestaPayload> | null;
  try {
    payload = (await request.json()) as Partial<EncuestaPayload>;
  } catch {
    return NextResponse.json({ error: 'Solicitud invalida' }, { status: 400 });
  }

  const validacion = validarEncuesta(payload);
  if (!validacion.ok) {
    return NextResponse.json(
      { error: 'Responda las tres preguntas', fields: validacion.errores },
      { status: 400 }
    );
  }

  try {
    await registrarRespuesta(validacion.datos);
    return NextResponse.json({ success: true });
  } catch (error) {
    if (isEncuestaConfigError(error)) {
      console.error('Configuracion de Airtable incompleta para la encuesta de auxilios:', error.message);
    } else {
      console.error('No se pudo guardar la respuesta de la encuesta de auxilios:', error);
    }

    return NextResponse.json(
      { error: 'No pudimos guardar su respuesta. Intente de nuevo en unos minutos.' },
      { status: 500 }
    );
  }
}
