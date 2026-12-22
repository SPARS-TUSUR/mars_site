// Progressive enhancements for the shared-hosting edition. Keep native links and video controls as fallbacks.
(() => {
  const one = (selector, root = document) => root.querySelector(selector)
  const all = (selector, root = document) => [...root.querySelectorAll(selector)]
  const path = location.pathname.replace(/\/$/, '')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const home = '/images/home/'
  const example = '/images/examples/orphys-'
  const asset = id => home + id + '.webp'
  const movie = id => home + id + '.mp4'
  const model = id => example + id + '-v1.webp'
  const demos = [
    ['create','ИИ-помощник','От запроса до схемы','Задайте состав линии подготовки газа. В демонстрации помощник собирает пять элементов. Давление и расход проверяем в ведомости потоков.','01:28'],
    ['isl','ИСУЛ','Смена на тренажёре','На фильтре растёт перепад давления. После отключения насоса сравните действия двух операторов и разберите оценку.','02:27'],
    ['sensor','Генератор компонентов','Свой компонент','Выберите домен, задайте порты и уравнение сопротивления. Проверьте модель на двух значениях расхода.','02:39']
  ]
  function show(src, title, video = true, link = '') {
    const modal = document.createElement('dialog')
    modal.className = 'ox-modal'
    modal.setAttribute('aria-label',title)
    modal.innerHTML = '<header><strong></strong><button aria-label="Закрыть">×</button></header>'
    one('strong', modal).textContent = title
    const media = document.createElement(video ? 'video' : 'img')
    media.src = src
    if (video) { media.controls = true; media.playsInline = true }
    else media.alt = title
    modal.append(media)
    if (link) {
      const a = document.createElement('a')
      a.href = link
      a.textContent = 'К описанию модели →'
      modal.append(a)
    }
    document.body.append(modal)
    modal.onclick = e => { if (e.target === modal || e.target.closest('header button')) modal.close() }
    modal.onclose = () => { if (video) media.pause(); modal.remove() }
    modal.showModal()
    if (video) media.play().catch(() => {})
  }
  function player(src, poster, title, duration) {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'ox-play'
    btn.setAttribute('aria-label','Смотреть видео. ' + title)
    btn.innerHTML = '<img alt=""><span aria-hidden="true">▶</span><time></time>'
    one('img',btn).src = poster
    one('time',btn).textContent = duration
    let preview
    function stop() {
      if (!preview) return
      preview.pause()
      preview.remove()
      preview = null
    }
    btn.onpointerenter = e => {
      if (['create','isl','target','sensor'].some(id=>src.endsWith('/'+id+'.mp4'))) return
      if (e.pointerType !== 'mouse' || reduced.matches || navigator.connection?.saveData) return
      stop()
      const v = preview = document.createElement('video')
      v.muted = true
      v.playsInline = true
      v.src = src + '#t=9,14'
      v.onplaying = () => v.classList.add('visible')
      v.ontimeupdate = () => { if (v.currentTime >= 14 && preview === v) stop() }
      btn.prepend(v)
      v.play().catch(()=>{})
    }
    btn.onpointerleave = stop
    btn.onclick = () => { stop(); show(src,title) }
    return btn
  }
  function heading(label,title) {
    return '<p class="eyebrow">'+label+'</p><h2 class="ox-title">'+title+'</h2>'
  }
  function highlights() {
    const section = document.createElement('section')
    section.className = 'ox-high shell'
    section.innerHTML = heading('Возможности ORPHYS','От запроса до тренировки оператора')+'<div class="ox-trio"></div>'
    demos.forEach(([id,label,title,text,time])=>{
      const card = document.createElement('article')
      card.innerHTML = '<h3>'+label+'</h3><p>'+text+'</p>'
      card.prepend(player(movie(id),asset(id),title,time))
      one('.ox-trio', section).append(card)
    })
    one('#workflow').after(section)
    one('#interface [role=group] button:last-child')?.click()
  }
  function capabilities() {
    const list = [
      ['Физическая модель','Проследите путь сырья через колонну, конденсатор и насосы. Сравните расчётный режим с проектными данными.','/images/examples/fractionation-aero-v2.webp','/#workflow'],
      ['Системы управления','Измените открытие жалюзи и посмотрите, как ПИД-регулятор возвращает температуру к уставке.', '/gas/air.webp','/materials/projectile-motion'],
      ['Связь физических доменов','Преобразуйте измерение температуры в сигнал регулятора и передайте команду вентилятору. Сопоставьте логику управления с работой аппарата.',model('avo-logic'),'/materials/projectile-motion'],
      ...[demos[0],demos[2],demos[1]].map(([id,label,title,text,time])=>[label,text,asset(id),movie(id),time])
    ]
    const section = document.createElement('section')
    section.className='ox-features shell'
    section.innerHTML=heading('Рабочая среда','Как устроен проект')+'<div class="ox-pair"><div></div><div class="ox-stage"></div></div>'
    const stage = one('.ox-stage',section)
    const rows = list.map(([title,text,img,href,time],i)=>{
      const row=document.createElement('article')
      row.innerHTML='<small>0'+(i+1)+' / 06</small><h3>'+title+'</h3><p>'+text+'</p>'
      const button=document.createElement(time?'button':'a')
      button.textContent=time?'Смотреть видео  ·  '+time+'  ↗':'Открыть модель →'
      if(time) button.onclick=()=>show(href,title)
      else button.href=href
      row.append(button)
      const frame=document.createElement('button')
      frame.className='ox-frame'
      frame.innerHTML='<img loading="lazy" alt="" src="'+img+'">'
      frame.setAttribute('aria-label',(time?'Смотреть видео. ':'Увеличить. ')+title)
      frame.onclick=()=>show(time?href:img,title,!!time)
      row.append(frame)
      one('.ox-pair > div',section).append(row)
      return row
    })
    one('#capabilities').after(section)
    let current=-1
    function update(){
      if(stage.offsetWidth===0) return
      const distances=rows.map(r=>Math.abs(r.getBoundingClientRect().top+r.offsetHeight/2-innerHeight*.49))
      const i=distances.indexOf(Math.min(...distances))
      if(i===current)return
      current=i
      rows.forEach((r,j)=>r.classList.toggle('ox-active',j===i))
      const [title,,img,href,time]=list[i]
      const b=one('.ox-frame',rows[i]).cloneNode(true)
      b.onclick=()=>show(time?href:img,title,!!time)
      stage.replaceChildren(b)
    }
    addEventListener('scroll',update,{passive:true})
    addEventListener('resize',update)
    update()
  }
  function projects() {
    const cases=[
      ['Инженерное моделирование','Как колонна отреагирует на рост подачи?','Сравните номинальный режим с увеличением начального расхода на 20 %. На графиках видны первый пик и выход на установившийся режим.','Через два часа модельного времени давление верха составляет 1 601,80 кПа, температура — 46,901 °C.','column-response','00:20','/#workflow','Изменить расход'],
      ['Обучение операторов','Как оператор действует при остановке насоса?','Перепад давления на фильтре растёт. Инструктор задаёт отказ насоса, а оператор выбирает действия на пульте ИСУЛ.','Сравнение двух вариантов действий с разбором начисленных и снятых баллов.','isl','02:27','/materials?kind=articles','Все демонстрации'],
      ['Автоматизация','Удержит ли автоматика температуру продукта?','Прикрываем входные жалюзи с 90° до 20° и наблюдаем за командой вентилятора.','Температура поднимается примерно до 46,5 °C и возвращается к уставке 40 °C.','air','00:30','/materials/projectile-motion','Изучить контур'],
      ['Подготовка газа','Сколько конденсата выделится после охлаждения?','Охлаждаем газ перед сепаратором. В ведомости потоков сравниваем выход жидкой фазы и отвод тепла.','Расход конденсата в ORPHYS составляет 92,85 кмоль/ч, в Aspen HYSYS — 92,63 кмоль/ч.','cold','00:25','/examples#cold','Сравнить расчёты'],
      ['Образование','Как показать затухание колебаний в RLC-цепи?','Изменяем сопротивление при неизменных индуктивности и ёмкости.','На графике напряжения видно, как меняются колебания при зарядке конденсатора.','damping','00:28','/materials/dc-circuit','Открыть эксперимент']
    ]
    const box=document.createElement('section')
    box.className='ox-cases'
    one('.content-page__header p:last-child').textContent='Выберите задачу, чтобы увидеть модель в работе и обсудить проверку на вашей установке.'
    const topics=document.createElement('nav')
    topics.className='ox-topics'
    topics.setAttribute('aria-label','Задачи по направлениям')
    box.append(topics)
    cases.forEach(([label,title,text,result,id,time,href,action],i)=>{
      const article=document.createElement('article')
      article.id='case-'+id
      const jump=document.createElement('a')
      jump.textContent=label
      jump.href='#'+article.id
      topics.append(jump)
      const gas=['air','cold'].includes(id)
      article.innerHTML='<div><p class="eyebrow">0'+(i+1)+'  /  '+label+'</p><h2>'+title+'</h2><p>'+text+'</p><p class="ox-result">'+result+'</p><a href="'+href+'">'+action+' →</a></div>'
      article.prepend(player(gas?'/gas/'+id+'.mp4':movie(id),gas?'/gas/'+id+(id==='cold'?'-scheme':'')+'.webp':asset(id),title,time))
      const discuss=document.createElement('a')
      discuss.href='mailto:support@orphys.ru?subject='+encodeURIComponent('Демонстрация ORPHYS — '+title)
      discuss.textContent='Обсудить задачу ↗'
      discuss.dataset.topic=label+' · '+title
      discuss.className='ox-discuss'
      one('.ox-result',article).parentElement.append(discuss)
      box.append(article)
    })
    one('.content-empty')?.remove()
    one('.content-page__header').after(box)
  }

  function catalog(){
    const mapping = {
      'body-trajectory':['Механика','projectile-visual','projectile-20261003'],
      'dc-circuit':['Электротехника','rlc-object','rlc-20261003'],
      'projectile-motion':['Автоматизация','avo-object','avo-20261003-3'],
      'control-system-characteristics':['Автоматизация','oscillation-visual','oscillation-20261003'],
      'rlc-time-domain':['Гидравлика','vessel-object','vessel-20261003']
    }
    const grid=one('.gas-studies')
    if(!grid)return
    grid.classList.add('ox-library')
    all('.study').forEach(card=>{
      card.id=one('video',card).getAttribute('src').split('/').pop().split('.')[0]
      card.dataset.group=card.id==='air'?'Автоматизация':'Нефтегаз'
    })
    all('.content-grid .content-card').forEach(card=>{
      const cover=one('.content-card__cover',card)
      const slug=cover.pathname.split('/').pop()
      const meta=mapping[slug]
      card.dataset.group=meta?.[0]||'Другое'
      if(meta){
        const [,pic,file]=meta
        cover.innerHTML='<img loading="lazy" src="'+model(pic)+'" alt="">'
        const link=one('.content-card__link',card)
        const actions=document.createElement('div')
        actions.className='ox-actions'
        link.before(actions)
        actions.append(link)
        const preview=document.createElement('button')
        preview.textContent='Увеличить'
        preview.onclick=()=>show(model(pic),one('h2',card).innerText,false,cover.href)
        actions.append(preview)
        actions.insertAdjacentHTML('beforeend','<a download href="/examples/models/'+file+'.json">Скачать схему ↓</a>')
      }
      grid.append(card)
    })
    const cards=[...grid.children]
    const nav=document.createElement('nav')
    nav.className='ox-filters'
    nav.setAttribute('aria-label','Разделы каталога')
    grid.before(nav)
    const groups=['Все модели','Нефтегаз','Автоматизация','Электротехника','Механика','Гидравлика']
    if(cards.some(c=>c.dataset.group==='Другое'))groups.push('Другое')
    groups.forEach((g,i)=>{
      const b=document.createElement('button')
      const matches=c=>!i||c.dataset.group===g
      b.textContent=g+'  '+cards.filter(matches).length
      b.setAttribute('aria-pressed',String(i===0))
      b.onclick=()=>{
        cards.forEach(c=>{
          c.hidden=!matches(c)
          if(!c.hidden&&!reduced.matches)c.animate([{opacity:.25,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'})
        })
        all('button',nav).forEach(item=>item.setAttribute('aria-pressed',String(item===b)))
        grid.classList.toggle('ox-filtered',i!==0)
      }
      nav.append(b)
    })
    if(location.hash==='#cold') one('#cold')?.scrollIntoView()
  }
  function editorial(){
    all('.study video').forEach(v=>{
      const card=v.closest('article')
      const label=one('.eyebrow',card)
      const time=label.textContent.split('·').pop().trim()
      label.textContent=label.textContent.split('·')[0].trim()
      v.replaceWith(player(v.src,v.poster,v.getAttribute('aria-label'),time))
    })
    if(path==='/examples')all('.ox-library article').forEach(card=>{
      const img=one('.ox-play img,.content-card__cover img',card)
      const area=one('.study-copy,.content-card__body',card)
      if(!img||!area)return
      const zoom=document.createElement('button')
      zoom.textContent='Увеличить изображение'
      zoom.className='ox-zoom'
      zoom.onclick=()=>show(img.src,one('h2,h3',card)?.textContent||'Модель',false)
      area.append(zoom)
    })
    const images={'1.4.57':asset('avo'),'1.4.56':asset('control'),'1.4.55':asset('signals')}
    all('.release-news-cover').forEach(el=>{
      const img=images[one('strong',el)?.textContent]
      if(img)one('img',el).src=img
    })
    all('.detail-page h1,.content-card h2 a').forEach(t=>t.textContent=t.textContent.replace(/^Orphys /,'ORPHYS ').replace(' 🍁',''))
    const summary=one('.detail-page__article header h1 + p')
    const first=one('.rich-content p,.page-blocks p')
    if(summary && first && summary.textContent.trim()===first.textContent.trim())first.remove()
    all('.detail-page p').forEach(el=>{
      for(const node of el.childNodes)if(node.nodeType===3)node.textContent=node.textContent.replace(/\bMARS\b/g,'ORPHYS')
    })
    const cover=images[one('.detail-page h1')?.textContent.split(' ')[1]]
    if(cover && path.includes('mars-release-') && !one('.detail-page img'))summary?.insertAdjacentHTML('afterend','<img class="ox-editorial" src="'+cover+'" alt="">')
    all('.detail-page article a[href$=".webp"]').forEach(a=>{
      if(one('img',a)){
        a.setAttribute('target','_blank')
        a.addEventListener('click',e=>{if(!e.ctrlKey&&!e.metaKey){e.preventDefault();show(a.href,one('img',a).alt,false)}})
      }
    })
    if(path==='/materials' && one('.content-filters')) {
      const header=one('.content-page__header p:last-child')
      header.textContent='Инженерные разборы, демонстрации ORPHYS и новости выпусков.'
    }
  }
  function contact(){
    const box=one('.contact-list')
    if(!box)return
    box.parentElement.classList.add('ox-contact')
    box.insertAdjacentHTML('afterend','<form class="ox-brief"><h2>Обсудить проект</h2><p>Опишите установку и задачу. После входа можно прикрепить схему или техническое задание и отправить обращение.</p><label>Название проекта<input required maxlength="140" name="title" placeholder="Например, тренажёр оператора"></label><label>Задача<textarea required maxlength="3000" rows="4" name="body" placeholder="Что вы хотите проверить на модели?"></textarea></label><button class="button button--primary">Продолжить в центре обращений →</button><small role="status"></small></form>')
    const form=one('.ox-brief')
    const email=document.createElement('a')
    email.className='ox-more'
    email.href='mailto:support@orphys.ru'
    email.textContent='Подготовить письмо без входа ↗'
    email.onclick=()=>{email.href='mailto:support@orphys.ru?subject='+encodeURIComponent(form.elements.title.value||'Демонстрация ORPHYS')+'&body='+encodeURIComponent(form.elements.body.value)}
    form.addEventListener('input',email.onclick)
    form.append(email)
    const key='mars-support-draft-project'
    function draft(){try{return JSON.parse(sessionStorage.getItem(key))||{}}catch{return {}}}
    const saved=draft()
    for(const n of ['title','body'])form.elements[n].value=saved[n]||''
    email.onclick()
    form.onsubmit=e=>{
      e.preventDefault()
      try{
        sessionStorage.setItem(key,JSON.stringify({...draft(),...Object.fromEntries(new FormData(form))}))
        location.assign('/support/?kind=project')
      }catch{one('small',form).textContent='Не удалось сохранить черновик. Напишите на support@orphys.ru.'}
    }
  }
  function download(){
    const card=one('[data-orphys-platforms]')
    if(!card||card.dataset.enhanced)return
    card.dataset.enhanced='true'
    const rows=all('.platform-row',card)
    if(rows.length!==2)return
    one('p',rows[0]).textContent='x64 · 1.4.59 · 589,7 МБ · 25.11.2026'
    one('p',rows[1]).textContent='x86_64 · 1.4.59-7.edu · 825 МБ · 11.12.2026'
    one('.platform-format',rows[0]).innerHTML='<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M1 4L10 3V11H1ZM12 2.7L23 1V11H12ZM1 13H10V21L1 20ZM12 13H23V23L12 21.3Z"/></svg>'
    one('.platform-format',rows[1]).innerHTML='<svg width="27" height="27" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.5"><path d="M2 7L12 2L22 7V17L12 22L2 17ZM2 7L12 12L22 7M12 12V22M7 4.5L17 9.5V14"/></svg>'
    card.insertAdjacentHTML('afterend','<div class="ox-install"><p>После заполнения анкеты загрузка начнётся автоматически. Для Linux доступна учебная сборка в формате RPM.</p><a href="/materials/mars-release-1-4-59">Что нового в версии 1.4.59 →</a></div>')
    card.closest('header').insertAdjacentHTML('beforeend','<div class="ox-product"><video controls playsinline preload="none" aria-label="Охлаждение продукта в ORPHYS" poster="/images/home/response-air.webp" src="/images/home/interface-tour.mp4"></video></div>')
    one('.ox-install').insertAdjacentHTML('beforeend','<details><summary>Совместимость и первый запуск</summary><p>Для Windows выберите установщик x64, для Linux — учебный RPM для x86_64. Уточните совместимость с вашим дистрибутивом и условия лицензирования у <a href="/contacts/">команды ORPHYS</a>.</p><p>После установки выберите <a href="/examples">пример</a>, скачайте схему и откройте её в ORPHYS. <a href="/help/#intro">Руководство пользователя →</a></p></details>')
  }
  function menu(){
    const bar=one('.orphys-content-page .site-header__inner')
    if(!bar)return
    const nav=one('nav',bar)
    bar.insertAdjacentHTML('beforeend','<button class="ox-menu" aria-label="Открыть меню" aria-expanded="false"><span></span><span></span></button>')
    nav.insertAdjacentHTML('beforeend','<a class="ox-menu-download" href="/download/">Скачать ORPHYS</a>')
    const b=one('.ox-menu',bar)
    function toggle(open){
      nav.classList.toggle('ox-open',open)
      b.setAttribute('aria-expanded',String(open))
      b.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню')
    }
    b.onclick=()=>toggle(!nav.classList.contains('ox-open'))
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('ox-open')){toggle(false);b.focus()}})
    document.addEventListener('click',e=>{if(!bar.contains(e.target))toggle(false)})
    all('a',nav).forEach(a=>{if(a.pathname===path)a.setAttribute('aria-current','page')})
  }
  function start(){
    menu()
    if(path==='/projects')projects()
    if(path==='/examples')catalog()
    if(document.body.classList.contains('orphys-content-page'))editorial()
    if(path==='/contacts')contact()
    if(path==='/download'){
      download()
      new MutationObserver(download).observe(one('main'),{childList:true,subtree:true})
    }
    if(!path && one('#interface')){
      highlights()
      const canvas=one('.hero [class*="__canvas"]')
      if(canvas && !reduced.matches){
        const zoom=()=>{
          const active=one('button[aria-pressed=true]',canvas)
          if(!active)return
          canvas.style.transformOrigin=active.style.left+' '+active.style.top
          canvas.getAnimations().filter(a=>a.id==='apparatus').forEach(a=>a.cancel())
          canvas.animate([{transform:'scale(1)'},{transform:'scale(1.13)',offset:.42},{transform:'scale(1)'}],{id:'apparatus',duration:1150,easing:'ease-in-out'})
        }
        new MutationObserver(zoom).observe(canvas,{subtree:true,attributes:true,attributeFilter:['aria-pressed']})
      }
    }
    if(path==='/capabilities' && one('#capabilities'))capabilities()
    document.documentElement.dataset.studioLoaded='yes'
    document.dispatchEvent(new Event('orphys:studio'))
  }
  function hydrated(){
    for(const entry of all('meta[data-ox-script]')){
      const s=document.createElement('script')
      s.src=entry.dataset.oxScript
      s.async=false
      document.body.append(s)
    }
    requestAnimationFrame(start)
  }
  if(one('meta[data-ox-script]')){
    if(document.documentElement.dataset.orphysReady) hydrated()
    else addEventListener('orphys:ready',hydrated,{once:true})
  }else start()
})()
