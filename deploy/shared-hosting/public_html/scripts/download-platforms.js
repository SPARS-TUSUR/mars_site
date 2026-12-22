// Old HTML has a Windows-only submit handler. Load the unified form instead.
(() => {
  const url = new URL(location.href);
  if (url.pathname.match(/^\/download(?:\/index\.html|\/)?$/) && url.searchParams.get('form') !== 'unified') {
    url.pathname = '/download/';
    url.searchParams.set('form', 'unified');
    location.replace(url.href);
  }
})();
