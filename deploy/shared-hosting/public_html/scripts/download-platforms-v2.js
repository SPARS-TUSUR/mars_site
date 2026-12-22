(() => {
  // A cached page can pair this script with the previous Windows-only form.
  if (document.querySelector('meta[data-ox-script*="download-platforms-v2.js?v=20261211-2"], script[src*="download-platforms-v2.js?v=20261211-2"]')) {
    const url = new URL(location.href);
    if (url.pathname.match(/^\/download(?:\/index\.html|\/)?$/) && url.searchParams.get('form') !== 'unified') {
      url.pathname = '/download/';
      url.searchParams.set('form', 'unified');
      location.replace(url.href);
    }
    return;
  }
  function installPlatformLinks() {
    const header = document.querySelector('.download-page__layout > header');
    const card = header?.querySelector('.download-page__release');
    const form = document.querySelector('form.download-form');
    if (!card || !form || card.hasAttribute('data-orphys-platforms')) return;
    const layout = header.parentElement;
    layout.classList.add('platform-layout');
    card.setAttribute('data-orphys-platforms', '');
    header.querySelector('h1').textContent = 'Скачать ORPHYS';
    header.querySelector('h1 + p').textContent = 'Выберите операционную систему.';
    form.id = 'installer-form';
    card.innerHTML = ['Windows', 'Linux'].map((name, i) =>
      '<div class="platform-row"><span class="platform-format" aria-hidden="true">' + (i ? '.rpm' : '.exe') +
      '</span><div class="platform-info"><h2>' + name + '</h2><p>' + (i ? 'Учебная сборка · x86_64' : 'Установщик · x64') +
      '</p></div><button class="platform-action" type="button" aria-pressed="false" aria-label="Выбрать ' + name +
      '" aria-controls="installer-form">Выбрать</button></div>'
    ).join('');
    const buttons = [...card.querySelectorAll('button')];
    function select(index) {
      const account = document.getElementById('mars-account-download');
      const target = account && !account.hidden ? account : form;
      card.dataset.platform = index ? 'linux' : 'windows';
      layout.classList.add('windows-open');
      buttons.forEach((button, i) => {
        button.setAttribute('aria-controls', target.id);
        button.setAttribute('aria-pressed', String(i === index));
        button.classList.toggle('platform-action--primary', i === index);
        button.textContent = i === index ? 'Выбрано' : 'Выбрать';
      });
      window.dispatchEvent(new Event('orphys:platform'));
      target.scrollIntoView({ block: 'start' });
      target.querySelector('input:not([type="hidden"]),button')?.focus({ preventScroll: true });
    }
    buttons.forEach((button, i) => button.onclick = () => select(i));
    if (location.hash === '#windows-download') select(0);
    if (location.hash === '#linux-download') select(1);
  }

  const start = () => {
    installPlatformLinks();
    new MutationObserver(installPlatformLinks).observe(document.body, { childList: true, subtree: true });
  };
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start, { once: true });
})();
