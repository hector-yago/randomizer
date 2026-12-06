import { almacen } from './almacen';

/** Retención declarada por tipo de dato (regla seguridad/privacidad-rgpd); un solo texto para el aviso y Ajustes. */
export const RETENCION: readonly string[] = [
  'Decisiones (título y opciones): hasta que las borres.',
  'Histórico de tiradas: las últimas 500; al pasar de ahí se descarta la más antigua.',
  'Últimos resultados de cada decisión: los 20 más recientes.',
];

export const TEXTO_PRIVACIDAD = 'Todo se guarda solo en este dispositivo y no se envía a ningún sitio. Puedes desactivar el histórico y borrarlo cuando quieras en Ajustes.';

/** Aviso de la primera apertura sobre el contenido guardado; se retira al aceptarlo y no vuelve a salir. */
export function mostrarAvisoPrivacidad(): void {
  if (almacen.leer().ajustes.avisoPrivacidad) return;
  const aviso = document.createElement('aside');
  aviso.className = 'aviso-privacidad';
  aviso.setAttribute('aria-label', 'Privacidad');
  const t = document.createElement('p');
  t.textContent = `Guardamos tus decisiones y tu histórico de tiradas. ${TEXTO_PRIVACIDAD}`;
  const entendido = document.createElement('button');
  entendido.type = 'button';
  entendido.className = 'boton secundario';
  entendido.textContent = 'Entendido';
  entendido.addEventListener('click', () => {
    aviso.remove();
    almacen.cambiar((e) => ({ ...e, ajustes: { ...e.ajustes, avisoPrivacidad: true } }));
  });
  const ajustes = document.createElement('a');
  ajustes.href = '#ajustes';
  ajustes.textContent = 'Ver Ajustes';
  aviso.append(t, ajustes, ' ', entendido);
  document.getElementById('app')?.before(aviso);
}
