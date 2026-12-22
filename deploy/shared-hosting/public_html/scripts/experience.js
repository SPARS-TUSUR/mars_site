(() => {
  const all=(s,el=document)=>[...el.querySelectorAll(s)]
  function requestForm(topic=''){
    const form=document.createElement('form')
    form.className='ox-request'
    form.innerHTML=`
      <label>Имя<input name="name" autocomplete="name" maxlength="100" required></label>
      <label>Электронная почта<input type="email" name="email" autocomplete="email" maxlength="254" required></label>
      <label>Организация <small>необязательно</small><input name="company" autocomplete="organization" maxlength="140"></label>
      <label>Что хотите проверить?<textarea name="task" placeholder="Например, как изменится давление при остановке насоса" rows="3" maxlength="2000" required></textarea></label>
      <input type="hidden" name="website">
      <label class="ox-agree"><input type="checkbox" name="consent" required><span>Соглашаюсь на обработку данных в соответствии с <a href="/privacy/" target="_blank" rel="noopener">политикой конфиденциальности</a>.</span></label>
      <button class="button button--primary" type="submit">Отправить заявку →</button>
      <output role="status" aria-live="polite"></output>`
    form.elements.task.value=topic
    form.onsubmit=async e=>{
      e.preventDefault()
      const submit=form.querySelector('button'),status=form.querySelector('output')
      if(submit.disabled)return
      const data=Object.fromEntries(new FormData(form))
      data.consent=form.elements.consent.checked
      submit.disabled=true;status.textContent='Отправляем…'
      try{
        const res=await fetch('/demo-request.php',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
        const result=await res.json()
        if(!res.ok||!result.accepted){status.textContent=result.error||'Проверьте данные.';submit.disabled=false;return}
        status.textContent='Заявка принята. Для ответа мы используем указанную почту.'
        form.replaceChildren(status)
      }catch{submit.disabled=false;status.textContent='Не удалось подтвердить отправку. Напишите на support@orphys.ru.'}
    }
    return form
  }
  function dialog(topic){
    const modal=document.createElement('dialog')
    modal.className='ox-inquiry'
    modal.setAttribute('aria-label','Запросить демонстрацию')
    modal.innerHTML='<header><h2>Запросить демонстрацию</h2><button aria-label="Закрыть">×</button></header><footer><a href="mailto:support@orphys.ru">support@orphys.ru</a><a href="tel:+73822413915">+7 (3822) 41-39-15</a><a href="/support/?kind=project">Через аккаунт ↗</a></footer>'
    modal.lastChild.before(requestForm(topic))
    modal.querySelector('button').onclick=()=>modal.close()
    modal.onclose=()=>modal.remove()
    document.body.append(modal);modal.showModal()
  }
  function start(){
    document.addEventListener('click',e=>{
      const btn=e.target.closest('[data-topic],.hero__actions button[aria-haspopup],button[aria-haspopup="dialog"]')
      if(!btn||(!btn.dataset.topic&&!btn.textContent.includes('Запросить демонстрацию')))return
      e.preventDefault();e.stopPropagation()
      dialog(btn.dataset.topic||'')
    },true)
    const account=document.querySelector('.ox-brief')
    if(account){
      const block=document.createElement('section')
      block.className='ox-contact-request'
      block.innerHTML='<h2>Обсудить проект</h2><p>Оставьте заявку без регистрации или приложите схему через личный кабинет.</p>'
      block.append(requestForm())
      const more=document.createElement('details')
      more.innerHTML='<summary>Прикрепить файлы через аккаунт</summary>'
      account.before(block);more.append(account);block.append(more)
    }
    all('.ox-data td').forEach(cell=>cell.dataset.label=cell.closest('table').querySelectorAll('thead th')[cell.cellIndex].textContent)
    all('.ox-features article').forEach((a,i)=>a.id='feature-'+i)
    const caps=document.querySelector('#capabilities [class*=__grid]')
    if(caps){
      const nav=document.createElement('nav')
      nav.className='ox-topics'
      nav.setAttribute('aria-label','Демонстрации инструментов')
      nav.innerHTML='<a href="#feature-3">ИИ-помощник ↓</a><a href="#feature-4">Генератор компонентов ↓</a><a href="#feature-5">Тренажёр ИСУЛ ↓</a>'
      caps.after(nav)
    }
    const bar=document.querySelector('.guide-header')
    if(bar){
      const home=document.createElement('a')
      home.href='/';home.textContent='На сайт ↗';home.className='ox-back';bar.prepend(home)
      const logo=bar.querySelector('img')
      if(logo){home.textContent='';home.setAttribute('aria-label','На главную ORPHYS');home.append(logo)}
      all('.guide-content h1[id],.guide-content h2[id]').forEach(h=>{
        const link=document.createElement('a')
        link.href='#'+h.id;link.className='ox-anchor';link.title='Ссылка на раздел'
        link.setAttribute('aria-label','Ссылка на раздел '+h.textContent)
        h.append(link)
      })
    }
    all('.hero [class*=__canvas]').forEach(c=>{
      c.addEventListener('click',()=>{
        if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
          c.closest('.hero').querySelector('table')?.animate([{opacity:.55},{opacity:1}],{duration:350})
      })
    })
  }
  if(document.querySelector('meta[data-ox-script]')&&!document.documentElement.dataset.studioLoaded)document.addEventListener('orphys:studio',()=>requestAnimationFrame(start),{once:true})
  else if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true})
  else start()
})()
