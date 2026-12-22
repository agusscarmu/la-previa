// Evita que un doble toque apriete, sin querer, un botón de la pantalla siguiente.

export const MS_GUARDIA = 500;

export function crearGuardia(ahora = Date.now) {
  let desde = -Infinity;
  return {
    cambio() { desde = ahora(); },
    permite: () => ahora() - desde >= MS_GUARDIA,
  };
}
