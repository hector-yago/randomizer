import { t } from '../i18n/t';
import { almacen } from './almacen';

/** Retención declarada por tipo de dato (regla seguridad/privacidad-rgpd); un solo texto para el aviso y Ajustes. */
export const RETENCION: readonly string[] = [t('privacidad.retencion.decisiones'), t('privacidad.retencion.historico'), t('privacidad.retencion.resultados')];

export const TEXTO_PRIVACIDAD = t('privacidad.texto');

/** Aviso de la primera apertura sobre el contenido guardado; se retira al aceptarlo y no vuelve a salir. */
export function mostrarAvisoPrivacidad(): void {
  if (almacen.leer().ajustes.avisoPrivacidad) return;
  const aviso = document.createElement('aside');
  aviso.className = 'aviso-privacidad';
  aviso.setAttribute('aria-label', t('privacidad.titulo'));
  const parrafo = document.createElement('p');
  parrafo.textContent = t('privacidad.aviso', { texto: TEXTO_PRIVACIDAD });
  const entendido = document.createElement('button');
  entendido.type = 'button';
  entendido.className = 'boton secundario';
  entendido.textContent = t('privacidad.entendido');
  entendido.addEventListener('click', () => {
    aviso.remove();
    almacen.cambiar((e) => ({ ...e, ajustes: { ...e.ajustes, avisoPrivacidad: true } }));
  });
  const ajustes = document.createElement('a');
  ajustes.href = '#ajustes';
  ajustes.textContent = t('privacidad.ver-ajustes');
  const retencion = document.createElement('ul');
  for (const linea of RETENCION) retencion.append(Object.assign(document.createElement('li'), { textContent: linea }));
  aviso.append(parrafo, retencion, ajustes, ' ', entendido);
  document.getElementById('app')?.before(aviso);
}
