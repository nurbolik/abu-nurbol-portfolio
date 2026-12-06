/* Applies the saved colour theme before first paint to avoid a light/dark flash.
   Kept as a separate file because the Content-Security-Policy forbids inline scripts.
   Stores only "light" or "dark"; no personal data. */
(function () {
  var theme = 'light';
  try {
    var saved = window.localStorage.getItem('sn-portfolio-theme');
    if (saved === 'dark' || saved === 'light') theme = saved;
  } catch (e) { /* storage may be blocked; keep the light default */ }
  document.documentElement.setAttribute('data-theme', theme);
}());
