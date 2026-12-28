/* Runs before the first paint, so a page never flashes in the other theme. The choice itself is made in shared/ui/theme.ts. */
(function () {
  var chosen = localStorage.getItem('orgyntra.theme');
  var dark = chosen ? chosen === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
})();
