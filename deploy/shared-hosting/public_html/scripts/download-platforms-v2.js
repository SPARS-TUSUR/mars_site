(() => {
  const rpm = 'https://github.com/fakeRrak/mars-release/releases/download/v1.4.59/orphys-1.4.59-7.edu.x86_64.rpm';

  function installPlatformLinks() {
    const header = document.querySelector('.download-page__layout > header');
    const card = header?.querySelector('.download-page__release');
    const form = document.querySelector('form.download-form');
    if (!card || !form || card.hasAttribute('data-orphys-platforms')) return;

    const layout = header.parentElement;
    const windowsOpen = layout.classList.contains('windows-open') || location.hash === '#windows-download';
    layout.classList.add('platform-layout');
    layout.classList.toggle('windows-open', windowsOpen);
    card.setAttribute('data-orphys-platforms', '');
    header.querySelector('h1').textContent = 'Скачать ORPHYS';
    const intro = header.querySelector('h1 + p');
    if (intro) intro.textContent = 'Выберите установщик для вашей системы.';
    form.id = 'windows-download';

    card.innerHTML = '<div class="platform-row"><span class="platform-format" aria-hidden="true">.exe</span><div class="platform-info"><h2>Windows</h2><p>Установщик для x64</p></div><button class="platform-action platform-action--primary" type="button" aria-controls="windows-download">Получить для Windows</button></div>' +
      '<div class="platform-row"><span class="platform-format" aria-hidden="true">.rpm</span><div class="platform-info"><h2>Linux</h2><p>Учебная сборка 1.4.59-7.edu, x86_64</p></div><a class="platform-action">Скачать RPM</a></div>';

    const windows = card.querySelector('button');
    windows.setAttribute('aria-expanded', String(windowsOpen));
    windows.addEventListener('click', () => {
      layout.classList.add('windows-open');
      windows.setAttribute('aria-expanded', 'true');
      const account = document.getElementById('mars-account-download');
      const target = account && !account.hidden ? account : form;
      windows.setAttribute('aria-controls', target.id);
      target.scrollIntoView({ block: 'start' });
      target.querySelector('input:not([type="hidden"]), button, a[href]')?.focus({ preventScroll: true });
    });
    card.querySelector('a').href = rpm;
  }

  function start() {
    installPlatformLinks();
    new MutationObserver(installPlatformLinks).observe(document.body, { childList: true, subtree: true });
  }
  const afterInitialRender = () => window.requestAnimationFrame(() => window.requestAnimationFrame(start));
  if (document.readyState === 'complete') afterInitialRender();
  else window.addEventListener('load', afterInitialRender, { once: true });
})();
