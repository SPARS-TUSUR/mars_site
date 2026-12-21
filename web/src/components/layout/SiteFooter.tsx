import Link from 'next/link'

import { Logo } from '../brand/Logo'

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell site-footer__grid">
        <div>
          <Logo />
          <p>Моделирование технологических процессов и систем управления.</p>
        </div>
        <div>
          <span className="footer-title">Продукт</span>
          <Link href="/capabilities/">Возможности</Link>
          <Link href="/download/">Скачать</Link>
          <Link href="/examples">Примеры</Link>
          <a href="/verification/">Проверка расчётов</a>
        </div>
        <div>
          <span className="footer-title">Ресурсы</span>
          <Link href="/materials">Материалы</Link>
          <Link href="/help/">Справка</Link>
          <Link href="/projects">Решения</Link>
        </div>
        <div className="footer-contacts">
          <span className="footer-title">Связаться</span>
          <a href="mailto:support@orphys.ru">support@orphys.ru</a>
          <a href="tel:+73822413915">+7 (3822) 41-39-15</a>
          <Link href="/contacts/">Контакты</Link>
          <a href="/#implementation">Внедрение и лицензии</a>
          <button className="footer-consent" type="button" data-consent-settings>
            Настройки аналитики
          </button>
        </div>
      </div>
      <div className="shell site-footer__bottom">
        <span>© {new Date().getFullYear()} ORPHYS</span>
        <span>Среда инженерного моделирования</span>
      </div>
    </footer>
  )
}
