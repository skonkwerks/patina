// Apply the stored theme mode and theme before the first paint, so the page does not flash the
// wrong one. A file rather than an inline script, so a Content-Security-Policy can forbid inline
// scripts. useThemeMode and useThemeName in src/hooks/theme.ts use the same keys and rules
// (src/lib/theme.ts, src/lib/storage.ts); the themes listed here are the ids of Patina's
// BUILT_IN_THEMES, which the showcase offers and src/lib/theme.spec.ts holds them to.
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

  var theme = null;
  try {
    theme = localStorage.getItem('patina.theme.name');
  } catch (_error) {
    theme = null;
  }
  // A theme the showcase does not offer keeps the one index.html opens in.
  if (
    [
      'catppuccin',
      'patina',
      'nord',
      'rosepine',
      'primer',
      'cobalt',
      'flexoki',
      'dracula',
      'mono',
    ].indexOf(theme) !== -1
  ) {
    document.documentElement.dataset.patinaTheme = theme;
  }
})();
