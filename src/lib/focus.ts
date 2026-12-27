/* Navigation croisée entre sections : la matrice, le graphe d'expertise, etc.
   demandent l'affichage d'une mission ou d'un projet par son identifiant. */
export const FOCUS_EVENT = "portfolio:focus";

export function focusItem(id: string) {
  window.dispatchEvent(new CustomEvent<string>(FOCUS_EVENT, { detail: id }));
}

export function onFocusItem(handler: (id: string) => void) {
  const listener = (e: Event) => handler((e as CustomEvent<string>).detail);
  window.addEventListener(FOCUS_EVENT, listener);
  return () => window.removeEventListener(FOCUS_EVENT, listener);
}
