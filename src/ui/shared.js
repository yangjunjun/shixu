export const $ = (s) => document.getElementById(s),
  copy = structuredClone,
  esc = (s) =>
    String(s)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
export const icons = {
  plus: 'M12 5v14M5 12h14',
  minus: 'M4 12h16',
  undo: 'M9 5L3 11l6 6M3 11h11q7 0 7 8',
  redo: 'M15 5l6 6-6 6m6-6H10q-7 0-7 8',
  folder: 'M2 6q0-2 2-2h6l3 3h7q2 0 2 2v9q0 2-2 2H4q-2 0-2-2zM2 10h20',
  down: 'M6 9l6 6 6-6',
  play: 'M6 4l14 8-14 8z',
  pause: 'M8 5v14M16 5v14',
  reset: 'M5 5v14M20 5L9 12l11 7z',
  link: 'M10 14l4-4M8 11l-3 3a4 4 0 0 0 6 6l3-3M16 13l3-3a4 4 0 0 0-6-6l-3 3',
  snap: 'M4 4h5v10a3 3 0 0 0 6 0V4h5v10a8 8 0 0 1-16 0zM4 9h5m6 0h5',
  edge: 'M2 4h7v5H2zM15 15h7v5h-7zM9 6h3v11h3',
  path: 'M3 5h5v5H3zM16 14h5v5h-5zM8 7h10v7M5 10v7h5',
  fit: 'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
  move: 'M12 2v20M2 12h20M8 6l4-4 4 4M8 18l4 4 4-4M6 8l-4 4 4 4M18 8l4 4-4 4',
  size: 'M2 12h20M7 7l-5 5 5 5M17 7l5 5-5 5',
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3q-1 0-1 2m0 3v.1',
  copy: 'M9 9h12v12H9zM15 6V3H3v12h3',
  trash: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
  close: 'M6 6l12 12M6 18L18 6',
  more: 'M4 12h.2m7.8 0h.2m7.8 0h.2',
}
export const icon = (k) =>
  '<svg viewBox="0 0 24 24" fill="' +
  (k === 'play' ? 'currentColor' : 'none') +
  '" stroke="currentColor" stroke-width="' +
  (k === 'more' ? 3 : 1.8) +
  '" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  icons[k] +
  '"/></svg>'
export const colors = ['#aaddff', '#c5bcff', '#ffcaab', '#a5edcd', '#92bdff', '#ffdf91'],
  inks = ['#123f67', '#362e75', '#773820', '#15553e', '#123d83', '#714a13']
