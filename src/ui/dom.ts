import { illustration } from "../abilities/art";
export function $<K extends string>(id: K) {
  return document.getElementById(id)! as ElementFor<K>;
}
export const paths: Record<string, string> = {
  play: "M3 1L15 8 3 15Z",
  pause: "M3 2h4v12H3zm6 0h4v12H9z",
  cup: "M4 1h8v1h4v5h-2v2h-3v1H9v3h3v2H4v-2h3v-3H5V9H2V7H0V2h4zM2 4v2h1v1h1V4zm10 0v3h1V6h1V4Z",
  sound:
    "M1 6h3l4-4v12l-4-4H1zm9-2 2 2v4l-2 2zm2-3h1l3 4v6l-3 4h-1v-2l2-3V6l-2-3Z",
  silent:
    "M1 6h3l4-4v12l-4-4H1zm9-1 1-1 2 2 2-2 1 1-2 3 2 3-1 1-2-2-2 2-1-1 2-3Z",
  aim: "M7 0h2v2h2v1h2v2h1v2h2v2h-2v2h-1v2h-2v1H9v2H7v-2H5v-1H3v-2H2V9H0V7h2V5h1V3h2V2h2zm0 4H5v1H4v6h1v1h6v-1h1V5h-1V4zM7 7h2v2H7Z",
  heart:
    "M1 3h2V2h3v1h1v1h2V3h1V2h3v1h2v5h-1v1h-1v1h-1v1h-1v1h-1v1H9v1H7v-1H6v-1H5v-1H4v-1H3V9H2V8H1Z",
  skull:
    "M4 1h8v1h2v2h1v7h-3v3h-2v-2H9v2H7v-2H6v2H4v-3H1V4h1V2h2zM3 6v3h4V7zm10 0-4 1v2h4Z",
};
export function icon(k: string, up = false) {
  const art = illustration(k, up);
  if (art) return art;
  return (
    '<svg class="icon" aria-hidden="true" viewBox="0 0 16 16" fill="currentColor"><path fill-rule="evenodd" d="' +
    paths[k] +
    '"/></svg>'
  );
}
