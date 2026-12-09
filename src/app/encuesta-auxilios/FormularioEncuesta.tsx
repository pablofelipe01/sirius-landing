'use client';

/**
 * Formulario de la consulta anonima sobre auxilios de Guaicaramo: tres
 * preguntas SI / NO. Valida en el navegador con las mismas reglas que el
 * servidor y guarda en Airtable por /api/encuesta-auxilios.
 *
 * Diseno: colores tomados del logo de Guaicaramo. La linea roja del horizonte
 * del logo se usa como barra de avance: se llena a medida que se responde.
 *
 * Como no se pide ningun dato de la persona, el unico freno a responder dos
 * veces es una marca en este navegador: despues de enviar, el dispositivo ya
 * no muestra el formulario. La marca no guarda las respuestas.
 */

import { FormEvent, useEffect, useState } from 'react';
import Image from 'next/image';
import {
  PREGUNTAS,
  RESPUESTAS,
  type EncuestaErrores,
  type EncuestaPayload,
  type PreguntaId,
  type Respuesta,
} from '@/lib/encuesta-auxilios/config';
import { validarEncuesta } from '@/lib/encuesta-auxilios/validation';

const STORAGE_KEY = 'encuesta-auxilios-respondida';

/** Colores del logo de Guaicaramo y sus derivados para texto y fondos. */
const PALETA = {
  '--palma': '#799D4B',
  '--monte': '#4C5B31',
  '--monte-oscuro': '#3B4726',
  '--fruto': '#EF4B25',
  '--tinta': '#2B3320',
  '--suave': '#5B6649',
  '--nube': '#EEF3E6',
  '--borde': '#C9D4B3',
  '--hilo': '#DDE5CF',
  '--anillo': 'rgba(121, 157, 75, 0.45)',
  '--error': '#B42318',
} as React.CSSProperties;

type Estado = 'formulario' | 'enviada' | 'yaRespondio';

function Logo() {
  return (
    <Image
      src="/logos/guaicaramo.png"
      alt="Guaicaramo"
      width={1616}
      height={643}
      priority
      sizes="176px"
      className="h-auto w-44"
    />
  );
}

/** La linea del horizonte del logo, usada como barra de avance. */
function Horizonte({ avance }: { avance: number }) {
  return (
    <div className="relative h-2 overflow-hidden rounded-full bg-(--hilo)" aria-hidden="true">
      <div
        className="absolute inset-y-0 left-0 rounded-full bg-(--fruto) motion-safe:transition-[width] motion-safe:duration-500 motion-safe:ease-out"
        style={{ width: `${Math.round(avance * 100)}%` }}
      />
    </div>
  );
}

function Marca() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-5 w-5">
      <path
        d="M4.5 10.5l3.5 3.5 7.5-8"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ResumenRespuestas({ respuestas }: { respuestas: EncuestaPayload['respuestas'] }) {
  return (
    <dl className="mt-10 divide-y divide-(--hilo) border-y border-(--hilo)">
      {PREGUNTAS.map((pregunta) => (
        <div key={pregunta.id} className="flex items-start justify-between gap-6 py-4">
          <dt className="text-[0.95rem] leading-snug text-(--tinta)">{pregunta.texto}</dt>
          <dd className="shrink-0 rounded-full bg-(--monte) px-4 py-1 text-sm font-extrabold text-white">
            {respuestas[pregunta.id]}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export default function FormularioEncuesta() {
  const [estado, setEstado] = useState<Estado>('formulario');
  const [respuestas, setRespuestas] = useState<EncuestaPayload['respuestas']>({});
  const [errores, setErrores] = useState<EncuestaErrores>({});
  const [errorGeneral, setErrorGeneral] = useState('');
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(STORAGE_KEY) === 'true') setEstado('yaRespondio');
    } catch {
      // Si el navegador bloquea localStorage, se muestra el formulario.
    }
  }, []);

  const respondidas = PREGUNTAS.filter((pregunta) => respuestas[pregunta.id]).length;

  function elegir(pregunta: PreguntaId, respuesta: Respuesta) {
    setRespuestas((previas) => ({ ...previas, [pregunta]: respuesta }));
    setErrores((previos) => {
      if (!previos[pregunta]) return previos;
      const siguientes = { ...previos };
      delete siguientes[pregunta];
      return siguientes;
    });
  }

  function mostrarErrores(nuevos: EncuestaErrores) {
    setErrores(nuevos);
    requestAnimationFrame(() => {
      document
        .querySelector('[data-con-error="true"]')
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorGeneral('');

    const payload: EncuestaPayload = { respuestas };
    const validacion = validarEncuesta(payload);
    if (!validacion.ok) {
      mostrarErrores(validacion.errores);
      return;
    }

    setEnviando(true);
    try {
      const response = await fetch('/api/encuesta-auxilios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        if (data?.fields) mostrarErrores(data.fields);
        setErrorGeneral(data?.error || 'No se pudo guardar la respuesta. Intente de nuevo.');
        return;
      }

      try {
        window.localStorage.setItem(STORAGE_KEY, 'true');
      } catch {
        // No es critico: solo evita que el mismo navegador responda dos veces.
      }
      setEstado('enviada');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setErrorGeneral('No hay conexión a internet. Revísela e intente de nuevo.');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main style={PALETA} className="flex-1 bg-white px-5 pb-16 pt-8 text-(--tinta) sm:pt-14">
      <div className="mx-auto w-full max-w-xl">
        <Logo />

        {estado === 'yaRespondio' && (
          <section className="mt-12">
            <Horizonte avance={1} />
            <h1 className="mt-8 text-[2rem] font-extrabold leading-tight tracking-tight text-(--monte)">
              Ya se envió una respuesta desde este dispositivo
            </h1>
            <p className="mt-3 text-lg leading-relaxed text-(--suave)">
              Cada persona responde una sola vez. Gracias por participar.
            </p>
          </section>
        )}

        {estado === 'enviada' && (
          <section className="mt-12">
            <Horizonte avance={1} />
            <h1 className="mt-8 text-[2rem] font-extrabold leading-tight tracking-tight text-(--monte)">
              Gracias por participar
            </h1>
            <p className="mt-3 text-lg leading-relaxed text-(--suave)">
              Su respuesta quedó registrada sin ningún dato que lo identifique.
            </p>
            <ResumenRespuestas respuestas={respuestas} />
          </section>
        )}

        {estado === 'formulario' && (
          <>
            <header className="mt-10">
              <h1 className="text-[2rem] font-extrabold leading-tight tracking-tight text-(--monte) sm:text-[2.5rem]">
                Consulta sobre auxilios
              </h1>
              <p className="mt-3 text-lg leading-relaxed text-(--suave)">
                Responda SI o NO a cada una de las tres preguntas.
              </p>
              <p className="mt-6 flex items-start gap-3 rounded-2xl bg-(--nube) px-4 py-3.5 text-[0.95rem] leading-snug text-(--monte)">
                <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0">
                  <rect x="4" y="9" width="12" height="8.5" rx="2" stroke="currentColor" strokeWidth="1.8" />
                  <path d="M7 9V6.5a3 3 0 016 0V9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
                <span>
                  <strong className="font-extrabold">Es anónima.</strong> No pedimos su nombre, su
                  documento ni ningún otro dato.
                </span>
              </p>
            </header>

            <form onSubmit={handleSubmit} noValidate className="mt-10">
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <Horizonte avance={respondidas / PREGUNTAS.length} />
                </div>
                <p className="shrink-0 text-sm font-bold tabular-nums text-(--suave)" aria-live="polite">
                  {respondidas} de {PREGUNTAS.length}
                </p>
              </div>

              <div className="mt-4 divide-y divide-(--hilo)">
                {PREGUNTAS.map((pregunta, indice) => {
                  const error = errores[pregunta.id];
                  return (
                    <div
                      key={pregunta.id}
                      role="radiogroup"
                      aria-labelledby={`${pregunta.id}-texto`}
                      aria-describedby={error ? `${pregunta.id}-error` : undefined}
                      data-con-error={error ? 'true' : undefined}
                      className="grid grid-cols-[2.25rem_1fr] gap-x-3 py-8"
                    >
                      <span
                        aria-hidden="true"
                        className="text-[2rem] font-extrabold leading-none text-(--palma)"
                      >
                        {indice + 1}
                      </span>
                      <div>
                        <p
                          id={`${pregunta.id}-texto`}
                          className="text-lg font-bold leading-snug text-(--tinta)"
                        >
                          {pregunta.texto}
                        </p>
                        <div className="mt-5 grid grid-cols-2 gap-3">
                          {RESPUESTAS.map((respuesta) => {
                            const elegida = respuestas[pregunta.id] === respuesta;
                            return (
                              <label key={respuesta} className="cursor-pointer">
                                <input
                                  type="radio"
                                  name={pregunta.id}
                                  value={respuesta}
                                  checked={elegida}
                                  onChange={() => elegir(pregunta.id, respuesta)}
                                  className="peer sr-only"
                                />
                                <span
                                  className={`flex h-16 items-center justify-center gap-2 rounded-full border-2 text-xl font-extrabold tracking-wide transition-colors peer-focus-visible:ring-4 peer-focus-visible:ring-(--anillo) ${
                                    elegida
                                      ? 'border-(--monte) bg-(--monte) text-white'
                                      : `bg-white text-(--monte) hover:border-(--palma) ${
                                          error ? 'border-(--error)' : 'border-(--borde)'
                                        }`
                                  }`}
                                >
                                  {elegida && <Marca />}
                                  {respuesta}
                                </span>
                              </label>
                            );
                          })}
                        </div>
                        {error && (
                          <p id={`${pregunta.id}-error`} className="mt-3 text-sm font-bold text-(--error)">
                            {error}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {errorGeneral && (
                <p
                  role="alert"
                  className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-[0.95rem] font-bold text-(--error)"
                >
                  {errorGeneral}
                </p>
              )}

              <button
                type="submit"
                disabled={enviando}
                className="mt-2 h-16 w-full rounded-full bg-(--monte) px-6 text-lg font-extrabold text-white transition-colors hover:bg-(--monte-oscuro) focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-(--anillo) disabled:cursor-not-allowed disabled:opacity-60"
              >
                {enviando ? 'Enviando…' : 'Enviar respuesta'}
              </button>
            </form>
          </>
        )}
      </div>
    </main>
  );
}
