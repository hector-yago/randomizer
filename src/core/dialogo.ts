import { t } from '../i18n/t';

/** Diálogo de confirmación propio (sustituye a `confirm`): accesible, con tema y foco gestionado. */
export interface OpcionesConfirmar {
  titulo: string;
  texto?: string;
  aceptar: string;
  /** Acción destructiva: el botón de aceptar se pinta de peligro. */
  peligro?: boolean;
}

export function confirmar(o: OpcionesConfirmar): Promise<boolean> {
  return new Promise((resolver) => {
    const previo = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const d = document.createElement('dialog');
    d.className = 'dialogo';
    const h = document.createElement('h2');
    h.textContent = o.titulo;
    h.id = `dialogo-${Math.random().toString(36).slice(2)}`;
    d.setAttribute('aria-labelledby', h.id);
    const botones = document.createElement('div');
    botones.className = 'dialogo-acciones';
    const cancelar = document.createElement('button');
    cancelar.type = 'button';
    cancelar.className = 'boton secundario';
    cancelar.textContent = t('comun.cancelar');
    const aceptar = document.createElement('button');
    aceptar.type = 'button';
    aceptar.className = `boton${o.peligro ? ' peligro-lleno' : ''}`;
    aceptar.textContent = o.aceptar;
    botones.append(cancelar, aceptar);
    d.append(h);
    if (o.texto) {
      const p = document.createElement('p');
      p.textContent = o.texto;
      d.append(p);
    }
    d.append(botones);
    let resultado = false;
    cancelar.addEventListener('click', () => d.close());
    aceptar.addEventListener('click', () => {
      resultado = true;
      d.close();
    });
    d.addEventListener('click', (e) => {
      if (e.target === d) d.close();
    });
    d.addEventListener('close', () => {
      d.remove();
      previo?.focus();
      resolver(resultado);
    });
    document.body.append(d);
    d.showModal();
    cancelar.focus();
  });
}
