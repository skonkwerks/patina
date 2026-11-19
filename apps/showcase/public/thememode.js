// Apply the stored theme mode before the first paint, so the page does not flash the wrong mode.
// A file rather than an inline script, so a Content-Security-Policy can forbid inline scripts.
// useThemeMode in src/hooks/theme.ts uses the same key and rule (src/lib/theme.ts, src/lib/storage.ts).
(function () {
  var mode = null;
  try {
    mode = localStorage.getItem('patina.theme.mode');
  } catch (_error) {
    mode = null;
  }
  // Anything but an explicit light or dark choice follows the system, as the hook does.
  var dark =
    mode === 'dark' ||
    (mode !== 'light' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.classList.add(dark ? 'dark' : 'light');
})();
