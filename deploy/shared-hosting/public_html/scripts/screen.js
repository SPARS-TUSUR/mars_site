// Progressive player. Keep native controls until the replacement is usable.
(() => {
  const chapters={
    isl:[[0,'Сценарий'],[36,'Тренды'],[72,'Ошибка оператора'],[108,'Резервный насос'],[126,'Оценка']],
    sensor:[[0,'Компоненты'],[19,'Формула'],[38,'Объектный режим'],[95,'Невязка'],[114,'Проверка расчёта']],
    create:[[0,'Помощник'],[20,'Запрос'],[40,'Линия'],[60,'Схема'],[70,'Давление']],
    target:[[0,'Цель'],[24,'Схема'],[36,'Запрос'],[48,'Подбор'],[72,'Проверка']]
  }
  // Readable equivalents of the notes embedded in small desktop recordings.
  const captions={
    'column-response':[[0,'Начальная подача сырья растёт с 144,63 до 173,55 т/ч (+20 %).'],[3,'Расчёт ORPHYS. Цветные кривые показывают выбранный режим, пунктир — номинальный.'],[14,'Через 120 минут давление верха составляет 1 601,80 кПа, температура — 46,901 °C.']],
    'interface-tour':[[0,'Продукт проходит через аппарат воздушного охлаждения.'],[3,'На визуальном слое видны температура продукта и команда вентилятора.'],[6,'Меняем угол открытия жалюзи с 90° до 20° и следим за температурой.']],
    air:[[0,'Температура продукта на выходе АВО. Уставка — 40 °C.'],[13,'Угол открытия входных жалюзи уменьшается с 90° до 20°.'],[18,'Температура достигает примерно 46,5 °C и возвращается к уставке.']],
    damping:[[0,'Сравниваем два режима RLC-цепи при одинаковой ёмкости и индуктивности.'],[15,'При увеличении сопротивления с 20 до 100 Ом колебания затухают быстрее.']],
    cold:[[0,'Газ охлаждается перед сепаратором. В ведомости сравниваем расходы фаз.']],
    inlet:[[0,'Два входных потока смешиваются. В сепараторе смесь разделяется на газ и жидкость.']]
  }
  const paths = {
    play:'M7 4v16l13-8Z',pause:'M8 5v14M16 5v14',
    full:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
    sound:'M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8M19 5q7 7 0 14',
    mute:'M3 9h4l5-4v14l-5-4H3ZM16 9l6 6M22 9l-6 6'
  }
  const clock = t => Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
  let current
  function mount(v) {
    if (v.closest('.study') || !v.controls || v.closest('.ox-play') || v.dataset.player) return
    const box=document.createElement('div')
    box.className='ox-cinema'
    box.innerHTML='<div class="ox-picture"></div><div class="ox-transport"><input type="range" min="0" max="1" step=".1" value="0" aria-label="Позиция видео"><time>0:00</time></div>'
    const picture=box.firstChild,bar=box.lastChild,seek=bar.firstChild,time=bar.lastChild
    const icon=(el,key,label)=>{
      el.title=label
      el.setAttribute('aria-label',label)
      el.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[key]+'"/></svg>'
    }
    function button(container,action){
      const el=document.createElement('button')
      el.type='button';el.onclick=action;container.append(el)
      return el
    }
    const play=()=>v.play().catch(()=>{if(v.isConnected && v.paused)box.classList.remove('running')})
    let interacted=false
    const toggle=()=>{interacted=true;if(v.paused)play();else v.pause()}
    const main=button(picture,toggle),small=button(bar,toggle)
    bar.prepend(small)
    const sound=button(bar,()=>{interacted=true;v.muted=!v.muted;if(!v.volume)v.volume=1})
    const volume=document.createElement('input')
    volume.type='range';volume.min=0;volume.max=1;volume.step='.05';volume.value=1
    volume.setAttribute('aria-label','Громкость');volume.className='ox-volume'
    volume.oninput=()=>{v.volume=volume.valueAsNumber;v.muted=!v.volume}
    bar.append(volume)
    function expand(){
      if(box.classList.contains('ox-expanded'))box.classList.remove('ox-expanded')
      else if(document.fullscreenElement===box)document.exitFullscreen()
      else if(box.requestFullscreen)box.requestFullscreen().catch(()=>{
        if(v.webkitEnterFullscreen)v.webkitEnterFullscreen()
        else box.classList.toggle('ox-expanded')
      })
      else v.webkitEnterFullscreen?.()
    }
    const full=button(bar,expand)
    full.hidden=!box.requestFullscreen&&!v.webkitEnterFullscreen
    const fullscreen=()=>icon(full,'full',document.fullscreenElement===box?'Выйти из полноэкранного режима':'На весь экран')
    box.onfullscreenchange=fullscreen;fullscreen()
    icon(main,'play','Воспроизвести')
    const update=()=>{
      const active=!v.paused&&!v.ended
      if(!active)box.classList.remove('idle')
      box.classList.toggle('running',active)
      icon(small,active?'pause':'play',active?'Пауза':'Воспроизвести')
      main.hidden=active
    }
    const position=()=>{
      const duration=Number.isFinite(v.duration)?v.duration:0
      if(v.closest('#task-panel'))document.querySelector('[aria-controls="task-panel"][aria-pressed=true]')?.style.setProperty('--playhead',(duration?v.currentTime/duration*100:0)+'%')
      seek.disabled=!duration;seek.max=duration||1;seek.value=v.currentTime
      seek.style.setProperty('--played',(v.currentTime/(duration||1)*100)+'%')
      time.textContent=clock(v.ended?Math.round(duration):v.currentTime)+(duration?' / '+clock(Math.round(duration)):'')
      seek.setAttribute('aria-valuetext',time.textContent)
    }
    seek.oninput=()=>{interacted=true;v.currentTime=seek.valueAsNumber;position()}
    function audio(){
      const muted=v.muted||!v.volume
      icon(sound,muted?'mute':'sound',muted?'Включить звук':'Выключить звук')
      volume.value=muted?0:v.volume
    }
    v.addEventListener('volumechange',audio)
    v.addEventListener('play',()=>{if(current!==v)current?.pause();current=v;update()})
    for(const ev of ['pause','ended'])v.addEventListener(ev,update)
    for(const ev of ['timeupdate','durationchange','loadedmetadata'])v.addEventListener(ev,position)
    v.addEventListener('error',()=>{time.textContent='Не удалось загрузить видео'})
    let timer
    function wake(){
      clearTimeout(timer)
      box.classList.remove('idle')
      timer=setTimeout(()=>{if(!v.paused)box.classList.add('idle')},2600)
    }
    v.addEventListener('play',wake)
    box.addEventListener('pointermove',wake)
    box.addEventListener('focusin',wake)
    v.addEventListener('click',toggle)
    box.addEventListener('keydown',e=>{
      if(e.key==='Escape')box.classList.remove('ox-expanded')
      if(e.target.matches('input,button'))return
      if(e.key===' '||e.key==='k'){e.preventDefault();toggle()}
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();v.currentTime+=e.key==='ArrowRight'?5:-5}
    })
    box.tabIndex=0
    const silent=/\/(column-response|interface-tour|damping|avo|air)\.mp4/.test(v.src)
    if(silent){sound.hidden=volume.hidden=true;v.muted=true}
    const auto=silent && !!v.closest('#task-panel,.ox-product') && !matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData
    v.dataset.player='true'
    v.before(box);picture.prepend(v);v.controls=false;v.playsInline=true
    audio();position();update()
    const id=v.src.split('/').pop().split('.')[0]
    const marks=chapters[id]
    if(captions[id]){
      const note=document.createElement('div')
      note.className='ox-caption'
      box.append(note)
      function caption(){
        const [,text]=captions[id].filter(([t])=>v.currentTime>=t).at(-1)||captions[id][0]
        if(note.textContent!==text)note.textContent=text
      }
      caption()
      v.addEventListener('timeupdate',caption)
    }
    if(marks){
      const nav=document.createElement('nav')
      nav.className='ox-chapters';nav.setAttribute('aria-label','Главы видео')
      for(const [t,name] of marks){
        const jump=button(nav,()=>{const seekToMark=()=>{v.currentTime=t}
          if(v.readyState)seekToMark()
          else v.addEventListener('loadedmetadata',seekToMark,{once:true})
          play()})
        jump.textContent=clock(t)+'  '+name
      }
      v.addEventListener('timeupdate',()=>marks.forEach(([t],i)=>{
        nav.children[i].classList.toggle('active',v.currentTime>=t&&v.currentTime<(marks[i+1]?.[0]??Infinity))
      }))
      box.append(nav)
    }
    if(auto){
      const observer=new IntersectionObserver(([entry])=>{
        if(!box.isConnected){observer.disconnect();return}
        if(entry.intersectionRatio<.25)v.pause()
        else if(entry.intersectionRatio>=.75&&!interacted&&!v.ended&&!document.querySelector('dialog[open]'))play()
      },{threshold:[.25,.75]})
      observer.observe(box)
      box.dispose=()=>observer.disconnect()
    }
  }
  const scan=node=>{
    if(node.nodeType!==1)return
    if(node.matches('video[controls]'))mount(node)
    else node.querySelectorAll('video[controls]').forEach(mount)
  }
  new MutationObserver(records=>{
    for(const record of records){
      for(const node of record.removedNodes)if(node.nodeType===1&&!node.isConnected){
        if(node.matches('.ox-cinema'))node.dispose?.()
        node.querySelectorAll('.ox-cinema').forEach(el=>el.dispose?.())
        node.querySelectorAll('video').forEach(v=>v.pause())
      }
      record.addedNodes.forEach(scan)
    }
  }).observe(document.body,{childList:true,subtree:true})
  if(document.querySelector('meta[data-ox-script]')&&!document.documentElement.dataset.orphysReady){
    document.addEventListener('orphys:studio',()=>scan(document.body),{once:true})
  }else scan(document.body)
})()
