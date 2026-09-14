import Link from 'next/link'

import { Logo } from '../brand/Logo'

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell site-footer__grid">
        <div><Logo /><p>Инструменты для моделирования, исследования и отработки систем управления.</p></div>
        <div><span className="footer-title">Продукт</span><Link href="/capabilities">Возможности</Link><Link href="/download">Скачать</Link><Link href="/examples">Примеры</Link></div>
        <div><span className="footer-title">Ресурсы</span><Link href="/materials">Материалы</Link><Link href="/help">Справка</Link><Link href="/projects">Проекты</Link></div>
        <div><span className="footer-title">Связаться</span><Link href="/contacts">Контакты</Link><button className="footer-consent" type="button" data-consent-settings>Настройки аналитики</button></div>
      </div>
      <div className="shell site-footer__bottom"><span>© {new Date().getFullYear()} СМ МАРС</span><span>Моделирование и автоматический расчёт систем</span></div>
    </footer>
  )
}
