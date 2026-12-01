/* Keep the same header actions available on every portal page. */
(() => {
  const refresh = document.getElementById('portal-update');
  const stamp = new URLSearchParams(location.search).get('hub-update');

  if (stamp) {
    document.querySelectorAll('link[rel="stylesheet"][href], img[src]').forEach(element => {
      const attribute = element.tagName === 'LINK' ? 'href' : 'src';
      const url = new URL(element.getAttribute(attribute), location.href);
      if (url.origin !== location.origin) return;
      url.searchParams.set('hub-update', stamp);
      element.setAttribute(attribute, url.toString());
    });
  }

  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (refresh) {
    refresh.addEventListener('click', () => {
      if (refresh.disabled) return;
      refresh.disabled = true;
      refresh.setAttribute('aria-busy', 'true');
      const label = refresh.querySelector('span:last-child');
      if (label) label.textContent = 'Updating';
      const url = new URL(location.href);
      url.searchParams.delete('refresh');
      url.searchParams.set('hub-update', String(Date.now()));
      if (reducedMotion()) location.replace(url.toString());
      else setTimeout(() => location.replace(url.toString()), 600);
    });
  }

  // On other pages, Info is a native link to this view on the home page.
  const apps = document.querySelector('.applications');
  const info = document.getElementById('portal-list-view');
  const home = document.querySelector('.site-header .wordmark');
  if (!apps || !info || !home) return;

  function setView(showInformation, scrollToApps = false) {
    apps.classList.toggle('portal-list-mode', showInformation);
    document.body.classList.toggle('portal-compact-grid', !showInformation);
    info.setAttribute('aria-pressed', String(showInformation));
    if (showInformation && scrollToApps) {
      requestAnimationFrame(() => requestAnimationFrame(() => {
        apps.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
      }));
    }
  }

  function applyLocation(scrollToApps = false) {
    const showInformation = new URLSearchParams(location.search).get('view') === 'info';
    setView(showInformation, scrollToApps && location.hash === '#apps');
  }

  applyLocation();
  window.addEventListener('pageshow', event => applyLocation(!event.persisted));
  window.addEventListener('popstate', () => applyLocation(true));

  info.addEventListener('click', event => {
    event.preventDefault();
    const url = new URL(location.href);
    url.searchParams.set('view', 'info');
    url.hash = 'apps';
    history.replaceState(null, '', url.toString());
    setView(true, true);
  });

  home.addEventListener('click', event => {
    event.preventDefault();
    const url = new URL(location.href);
    url.searchParams.delete('view');
    url.hash = '';
    history.replaceState(null, '', url.toString());
    setView(false);
    window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' });
  });
})();
