import type { Metadata } from 'next';
import { Nunito } from 'next/font/google';
import FormularioEncuesta from './FormularioEncuesta';

/**
 * Consulta anonima sobre auxilios para Guaicaramo. Se llega por enlace
 * directo: no aparece en el menu, en el sitemap ni en buscadores, y se sirve
 * sin el marco del sitio de Sirius.
 */

// Sans de terminales redondeados, en linea con el logotipo de Guaicaramo.
const nunito = Nunito({ subsets: ['latin'], display: 'swap' });

const DESCRIPCION = 'Consulta anónima de tres preguntas. Responda SI o NO a cada una.';

export const metadata: Metadata = {
  title: { absolute: 'Consulta sobre auxilios | Guaicaramo' },
  description: DESCRIPCION,
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
  // El enlace se comparte por WhatsApp: la vista previa debe ser de Guaicaramo,
  // no la imagen por defecto del sitio de Sirius.
  openGraph: {
    type: 'website',
    locale: 'es_CO',
    title: 'Consulta sobre auxilios',
    description: DESCRIPCION,
    images: [{ url: '/logos/guaicaramo.png', width: 1616, height: 643, alt: 'Guaicaramo' }],
  },
};

export default function EncuestaAuxiliosPage() {
  return (
    <div className={`${nunito.className} flex flex-1 flex-col`}>
      <FormularioEncuesta />
    </div>
  );
}
