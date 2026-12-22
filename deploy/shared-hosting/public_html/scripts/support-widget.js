(() => {
  const mount = () => {
  if (document.getElementById('mars-help-launcher')) return;
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = '/styles/support-widget.css?v=20261001-15'; document.head.append(css);
  const button = document.createElement('button'); button.id = 'mars-help-launcher'; button.className = 'mars-help-launcher'; button.type = 'button'; button.setAttribute('aria-label', 'Открыть чат поддержки'); button.setAttribute('aria-expanded', 'false'); button.setAttribute('aria-controls', 'mars-help-panel');
  if(location.pathname.startsWith('/support')||location.pathname.startsWith('/admin'))button.style.display='none';
  button.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6 4V6a2 2 0 0 1 2-2Z"/><path d="M7 9h10M7 13h6"/></svg><span>Поддержка</span>';
  const panel = document.createElement('section'); panel.id = 'mars-help-panel'; panel.className = 'mars-help-panel'; panel.hidden = true; panel.setAttribute('role','dialog'); panel.setAttribute('aria-label','Помощь и обратная связь');
  const top = document.createElement('div'); top.className = 'mars-help-top'; top.innerHTML = '<span>На связи с ORPHYS</span><div><button type="button" class="mars-help-expand" aria-label="Развернуть чат" aria-pressed="false">⤢</button><button type="button" aria-label="Закрыть окно поддержки">×</button></div>';
  const iframe = document.createElement('iframe'); iframe.title = 'Центр обращений ORPHYS'; panel.append(top, iframe); document.body.append(panel, button);
  let loaded = false,projectView=false,authPreviousOverflow=document.body.style.overflow;
  window.addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==iframe.contentWindow||e.data?.type!=='mars-support-auth')return;const active=e.data.active===true;if(active&&!panel.classList.contains('mars-help-panel--auth')&&!panel.classList.contains('mars-help-panel--project'))authPreviousOverflow=document.body.style.overflow;panel.classList.toggle('mars-help-panel--auth',active);document.body.style.overflow=(active||panel.classList.contains('mars-help-panel--project'))&&!panel.hidden?'hidden':authPreviousOverflow;});
  window.addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==iframe.contentWindow||e.data?.type!=='mars-support-project')return;projectView=e.data.active===true;if(projectView&&!panel.classList.contains('mars-help-panel--auth')&&!panel.classList.contains('mars-help-panel--project'))authPreviousOverflow=document.body.style.overflow;panel.classList.toggle('mars-help-panel--project',projectView);document.body.style.overflow=(projectView||panel.classList.contains('mars-help-panel--auth'))&&!panel.hidden?'hidden':authPreviousOverflow;});
  iframe.addEventListener('load',()=>iframe.contentWindow.postMessage({type:'mars-support-visible',visible:!panel.hidden},location.origin));
  function close() { iframe.contentWindow.postMessage({type:'mars-support-visible',visible:false},location.origin);panel.hidden=true;panel.classList.remove('mars-help-panel--auth','mars-help-panel--project');document.body.style.overflow=authPreviousOverflow; button.setAttribute('aria-expanded','false'); button.focus(); }
  function open(kind) {
    if(location.pathname.startsWith('/admin')||location.pathname.startsWith('/support')){location.href='/support/'+(kind?'?kind='+encodeURIComponent(kind):'');return;}
    if(kind)projectView=['project','account'].includes(kind);
    if(projectView){if(!panel.classList.contains('mars-help-panel--auth')&&!panel.classList.contains('mars-help-panel--project'))authPreviousOverflow=document.body.style.overflow;panel.classList.add('mars-help-panel--project');document.body.style.overflow='hidden';}
    if(!loaded) {iframe.src='/support/?embed=1'+(kind?'&kind='+encodeURIComponent(kind):'');loaded=true;}
    else if(kind) iframe.contentWindow.postMessage({type:'mars-support-kind',kind},location.origin);
    if(kind==='account'&&!accountUser){panel.classList.add('mars-help-panel--auth');document.body.style.overflow='hidden';}
    panel.hidden=false;iframe.contentWindow.postMessage({type:'mars-support-visible',visible:true},location.origin); button.setAttribute('aria-expanded','true');top.querySelector('[aria-label="Закрыть окно поддержки"]').focus();
  }
  button.addEventListener('click',()=>panel.hidden?open():close());top.querySelector('[aria-label="Закрыть окно поддержки"]').addEventListener('click',close);
  const expand=top.querySelector('.mars-help-expand');
  expand.addEventListener('click',()=>{const large=panel.classList.toggle('mars-help-panel--expanded');expand.setAttribute('aria-pressed',String(large));expand.setAttribute('aria-label',large?'Свернуть чат':'Развернуть чат');expand.textContent=large?'⤡':'⤢';});
  window.addEventListener('message',e=>{if(e.origin===location.origin && e.source===iframe.contentWindow && e.data?.type==='mars-support-expand'){if(!panel.classList.contains('mars-help-panel--expanded'))expand.click();}});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)close();});
  document.addEventListener('click',e=>{const target=e.target.closest('[data-mars-support]');if(target){e.preventDefault();open(target.dataset.marsSupport);}});
  window.addEventListener('message',e=>{if(e.origin===location.origin&&e.source===iframe.contentWindow&&e.data?.type==='mars-support-close')close();});
  let accountUser=null,accountCsrf='',notifications=[],notificationTeam=false,drawer=null,drawerPreviousOverflow='';
  const safe=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const personIcon='<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></svg>';
  const bellIcon='<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4"/></svg>';
  function closeDrawer(){if(drawer){drawer.remove();drawer=null;document.body.style.overflow=drawerPreviousOverflow;document.getElementById('mars-account-entry')?.focus();}document.getElementById('mars-account-entry')?.setAttribute('aria-expanded','false');}
  function showDrawer(mode='account') {
    if(!accountUser)return;
    closeDrawer();drawerPreviousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';drawer=document.createElement('div');drawer.className='mars-account-overlay';
    const role=accountUser.role;
    const icon=paths=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths+'</svg>';
    const icons={profile:personIcon,tickets:icon('<path d="M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6 4V6a2 2 0 0 1 2-2Z"/><path d="M7 9h10M7 13h6"/>'),bell:bellIcon,settings:icon('<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>'),logout:icon('<path d="M9 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M14 8l4 4-4 4M8 12h13"/>'),plus:icon('<path d="M12 5v14M5 12h14"/>')};
    const initials=(accountUser.name||'').trim().split(/\s+/).filter(Boolean).slice(0,2).map(word=>Array.from(word)[0]).join('').toLocaleUpperCase('ru')||'М';
    const unread=notifications.reduce((sum,n)=>sum+Number(n.unread),0);
    const row=(href,kind,title,description,svg,count=0)=>'<a href="'+href+'"'+(kind?' data-mars-support="'+kind+'"':'')+' class="mars-drawer-item"><span class="mars-drawer-icon">'+svg+'</span><span class="mars-drawer-copy"><strong>'+title+'</strong><small>'+description+'</small></span>'+(count?'<span class="mars-drawer-count" aria-label="Новых сообщений: '+count+'">'+(count>99?'99+':count)+'</span>':'<span class="mars-drawer-chevron" aria-hidden="true">›</span>')+'</a>';
    drawer.innerHTML='<section class="mars-account-drawer" role="dialog" aria-modal="true" aria-label="'+(mode==='notifications'?'Уведомления':'Меню аккаунта')+'"><div class="mars-drawer-heading"><div><span class="mars-drawer-eyebrow">ВАШЕ ПРОСТРАНСТВО В ORPHYS</span><strong>'+(mode==='notifications'?'Уведомления':'Личный кабинет')+'</strong></div><button type="button" aria-label="Закрыть меню аккаунта">×</button></div><div class="mars-drawer-identity"><div class="mars-drawer-avatar" aria-hidden="true">'+safe(initials)+'</div><div class="mars-drawer-person"><strong>'+safe(accountUser.name||accountUser.email)+'</strong><span>'+safe(accountUser.email)+'</span>'+(accountUser.organization?'<small>'+safe(accountUser.organization)+'</small>':'')+'</div></div><div class="mars-drawer-content">'+(mode==='notifications'?'<div class="mars-notification-list">'+(notifications.length?notifications.map(n=>'<a href="'+(notificationTeam?'/admin/support.php?ticket=':'/support/?ticket=')+n.id+'" data-notification-ticket="'+n.id+'"><span>ORPHYS-'+n.id+' · '+(notificationTeam?'Новое сообщение пользователя':'Новый ответ по обращению')+'</span><strong>'+safe(n.title)+'</strong><small>Непрочитанных сообщений: '+n.unread+'</small></a>').join(''):'<div class="mars-drawer-empty"><span class="mars-empty-icon">'+bellIcon+'</span><strong>Вы всё прочитали</strong><p>Новые ответы по обращениям появятся здесь.</p></div>')+'</div>':'<a class="mars-drawer-create" href="/support/?kind=problem" data-mars-support="problem">'+icons.plus+'<span>Создать обращение</span><span aria-hidden="true">↗</span></a><p class="mars-drawer-section-label">МОЙ АККАУНТ</p><nav class="mars-drawer-nav" aria-label="Аккаунт">'+row('/support/?kind=profile','profile','Мой профиль','Имя, организация и пароль',icons.profile)+row('/support/?kind=account','account','Мои обращения','Переписка и статус заявок',icons.tickets,notificationTeam?0:unread)+'<button class="mars-drawer-item mars-drawer-notifications" type="button"><span class="mars-drawer-icon">'+icons.bell+'</span><span class="mars-drawer-copy"><strong>Уведомления</strong><small>'+(unread?'Есть непрочитанные сообщения':'Все обновления в одном месте')+'</small></span>'+(unread?'<span class="mars-drawer-count">'+(unread>99?'99+':unread)+'</span>':'<span class="mars-drawer-chevron" aria-hidden="true">›</span>')+'</button></nav>'+(['support','admin'].includes(role)?'<p class="mars-drawer-section-label">КОМАНДА ORPHYS</p><nav class="mars-drawer-nav" aria-label="Команда">'+(role==='admin'?row('/admin/','','Администрирование','Контент и настройки сайта',icons.settings)+row('/admin/accounts.php','','Аккаунты и права','Управление доступом',icons.profile):'')+row('/admin/support.php','','Техподдержка','Обращения пользователей',icons.tickets,notificationTeam?unread:0)+'</nav>':''))+'</div><div class="mars-drawer-footer">'+(mode==='account'?'<button type="button" class="mars-drawer-logout">'+icons.logout+'<span>Выйти из аккаунта</span></button>':'<button type="button" class="mars-drawer-back">← Вернуться в кабинет</button>')+'<span class="mars-drawer-footer-note">ORPHYS · От идеи до испытаний</span></div></section>';
    document.body.append(drawer);document.getElementById('mars-account-entry')?.setAttribute('aria-expanded','true');
    drawer.querySelector('[aria-label="Закрыть меню аккаунта"]').onclick=closeDrawer;
    drawer.addEventListener('click',e=>{if(e.target===drawer)closeDrawer();});
    drawer.querySelectorAll('[data-mars-support]').forEach(link=>link.addEventListener('click',closeDrawer));
    drawer.querySelectorAll('[data-notification-ticket]').forEach(link=>link.onclick=e=>{if(notificationTeam)return;e.preventDefault();const id=link.dataset.notificationTicket;closeDrawer();if(location.pathname.startsWith('/support')){location.href='/support/?ticket='+id;return;}if(!loaded){iframe.src='/support/?embed=1&ticket='+id;loaded=true;}else iframe.contentWindow.postMessage({type:'mars-support-ticket',id},location.origin);open();});
    const notify=drawer.querySelector('.mars-drawer-notifications');if(notify)notify.onclick=()=>showDrawer('notifications');
    const back=drawer.querySelector('.mars-drawer-back');if(back)back.onclick=()=>showDrawer();
    const logout=drawer.querySelector('.mars-drawer-logout');if(logout)logout.onclick=async()=>{logout.disabled=true;try{const response=await fetch('/support-api.php?action=logout',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','X-CSRF-Token':accountCsrf},body:'{}'});if(!response.ok)throw new Error();closeDrawer();loaded=false;iframe.src='about:blank';panel.hidden=true;button.setAttribute('aria-expanded','false');await refreshAccount();}catch{logout.textContent='Не удалось выйти. Повторить';logout.disabled=false;}};
    drawer.querySelector('[aria-label="Закрыть меню аккаунта"]').focus();
  }
  window.addEventListener('orphys:platform',()=>document.getElementById('mars-account-download')?.updatePlatform?.());
  function refreshDownload() {
    if(location.pathname.replace(/\/$/,'')!=='/download')return;
    const form=document.querySelector('form.download-form');if(!form)return;
    let box=document.getElementById('mars-account-download');
    if(!box){box=document.createElement('section');box.id='mars-account-download';box.className='download-form';form.before(box);}
    form.hidden=!!accountUser;form.style.display=accountUser?'none':'';box.hidden=!accountUser;box.style.display=accountUser?'':'none';
    const invite=document.getElementById('mars-download-account');if(invite)invite.hidden=!!accountUser;
    if(!accountUser){delete box.dataset.user;box.replaceChildren();return;}
    if(box.dataset.user===String(accountUser.id))return;
    box.dataset.user=String(accountUser.id);
    box.innerHTML='<p>Вы вошли в аккаунт. Повторно заполнять анкету не нужно.</p><button type="button" class="button button--primary"></button><p role="alert" hidden></p><a download hidden></a>';
    const button=box.querySelector('button'),message=box.querySelector('[role="alert"]'),link=box.querySelector('a');
    const platform=()=>document.querySelector('[data-orphys-platforms]')?.dataset.platform || 'windows';
    const label=()=>platform()==='linux'?'Linux · RPM':'Windows · EXE';
    box.updatePlatform=()=>{
      button.textContent='Скачать для '+label();
      message.hidden=true;
      link.hidden=true;
      link.removeAttribute('href');
    };
    box.updatePlatform();
    button.onclick=async()=>{
      const choices=document.querySelectorAll('.platform-action');
      choices.forEach(el=>{el.disabled=true;});
      button.disabled=true;
      box.updatePlatform();
      try{
        const response=await fetch('/api/download-access',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({platform:platform()})});
        const data=await response.json();
        if(!response.ok||!data.downloadUrl)throw Error(data.error||'Не удалось подготовить файл');
        link.href=data.downloadUrl;
        link.textContent='Если загрузка не началась, скачайте файл вручную ↓';
        link.hidden=false;
        link.click();
      }catch(e){message.textContent=e.message;message.hidden=false;}
      finally{button.disabled=false;choices.forEach(el=>{el.disabled=false;});}
    };
  }
  async function refreshAccount() {
    const link=document.getElementById('mars-account-entry'),bell=document.getElementById('mars-account-bell');if(!link)return;
    try {
      const response=await fetch('/support-api.php?action=session',{credentials:'same-origin',cache:'no-store'});if(!response.ok)return;const data=await response.json();accountUser=data.user;accountCsrf=data.csrf;refreshDownload();
      if(accountUser){delete link.dataset.marsSupport;link.classList.add('mars-account-entry--signed-in');link.innerHTML=personIcon;link.setAttribute('aria-label','Открыть меню аккаунта');link.onclick=e=>{e.preventDefault();showDrawer();};bell.hidden=false;
        const response=await fetch('/support-api.php?action=notifications',{credentials:'same-origin',cache:'no-store'});if(response.ok){const data=await response.json();notifications=data.notifications;notificationTeam=data.team;const count=notifications.reduce((sum,n)=>sum+Number(n.unread),0);bell.innerHTML=bellIcon+(count?'<span class="mars-notification-count">'+(count>99?'99+':count)+'</span>':'');bell.setAttribute('aria-label','Уведомления'+(count?': '+count+' новых сообщений':''));}
      }else{link.classList.remove('mars-account-entry--signed-in');link.innerHTML='<span class="mars-account-desktop">Войти</span><span class="mars-account-mobile">Войти</span>';link.dataset.marsSupport='account';link.setAttribute('aria-label','Войти или зарегистрироваться');link.onclick=null;bell.hidden=true;notifications=[];closeDrawer();}
    }catch{}
  }
  function accountEntry() {
    const header=document.querySelector('.site-header__actions') || document.querySelector('.site-header__inner') || document.querySelector('.ms-header');
    if(header && !document.getElementById('mars-account-entry')) {
      const controls=document.createElement('div');controls.className='mars-account-controls';controls.innerHTML='<button id="mars-account-bell" class="mars-account-bell" type="button" aria-label="Уведомления" hidden>'+bellIcon+'</button><a id="mars-account-entry" class="mars-account-entry" href="/support/?kind=account" data-mars-support="account"><span class="mars-account-desktop">Войти</span><span class="mars-account-mobile">Войти</span></a>';header.prepend(controls);controls.querySelector('#mars-account-bell').onclick=()=>showDrawer('notifications');refreshAccount();
    }
    if(location.pathname.replace(/\/$/,'')==='/download' && !document.getElementById('mars-download-account')) {
      const host=document.querySelector('.download-page__layout>header');
      if(host){const box=document.createElement('aside');box.id='mars-download-account';box.className='mars-download-account';box.innerHTML='<strong>Создайте аккаунт ORPHYS</strong><p>Обращайтесь в поддержку, обсуждайте идеи и отслеживайте заявки в личном кабинете.</p><a href="/support/?kind=account" data-mars-support="account">Войти / Зарегистрироваться →</a><small>По паролю или одноразовому коду из письма. Регистрация для скачивания необязательна.</small>';host.append(box);}
    }
  }
  window.addEventListener('message',e=>{if(e.origin===location.origin&&e.source===iframe.contentWindow&&e.data?.type==='mars-support-account-changed')refreshAccount();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeDrawer();if(e.key==='Tab'&&drawer){const items=[...drawer.querySelectorAll('a,button:not(:disabled)')];const first=items[0],last=items.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}});
  setInterval(()=>{if(accountUser&&!document.hidden)refreshAccount();},30000);
  accountEntry();
  const placeSolution=()=>{refreshDownload();if(location.pathname==='/') {
    const main=document.querySelector('main');
    if(main && !document.getElementById('mars-custom-solution')) {
      const section=document.createElement('section');section.id='mars-custom-solution';section.className='mars-custom-solution';
      section.innerHTML='<div><span class="mars-custom-eyebrow">ВАШ ПРОДУКТ · НАША ЭКСПЕРТИЗА</span><h2>Разработаем решение на базе ORPHYS<br>для вашего продукта</h2><p>Обсудим математическую модель, алгоритмы управления и интерфейс для вашего продукта. Требования, вопросы и ход рассмотрения — в одной заявке.</p></div><div class="mars-custom-action"><a href="/support/?kind=project" data-mars-support="project">Обсудить проект <span aria-hidden="true">↗</span></a><small>Оставьте заявку и отслеживайте её рассмотрение</small></div>';
      const downloadCta=main.querySelector('.home-cta'); if(downloadCta) downloadCta.before(section); else main.append(section);
    }
  }
  };placeSolution();setInterval(placeSolution,2000);
  return () => {
    if(new URLSearchParams(location.search).has('embed')) return;
    if(!css.isConnected)document.head.append(css);
    if(!panel.isConnected)document.body.append(panel);
    if(!button.isConnected)document.body.append(button);accountEntry();
  };
  };
  const ready = () => {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const restore=mount();
      if(!restore)return;
      // Preserve the same dialog and its state when navigation replaces the body.
      const observer = new MutationObserver(restore);
      observer.observe(document.body,{childList:true});
    }));
  };
  if(document.readyState==='complete') ready();
  else window.addEventListener('load',ready,{once:true});
})();
