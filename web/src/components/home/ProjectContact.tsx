'use client'

import { useRef } from 'react'
import styles from './HeroWindow.module.css'

export function ProjectContact() {
  const dialog = useRef<HTMLDialogElement>(null)

  return (
    <>
      <button
        type="button"
        className="button button--primary"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        Обсудить проект <span aria-hidden="true">↗</span>
      </button>
      <dialog
        ref={dialog}
        className={styles.contact}
        aria-label="Обсудить проект"
        onClick={(event) => {
          if (event.currentTarget === event.target) dialog.current?.close()
        }}
      >
        <div>
          <div className={styles.bar}>
            Команда ORPHYS
            <button type="button" aria-label="Закрыть контакты" onClick={() => dialog.current?.close()}>
              ×
            </button>
          </div>
          <div className={styles.channels}>
            <h2>Обсудить проект</h2>
            <p>
              Какую систему вы моделируете и что хотите проверить? Для первого разговора достаточно краткого
              описания.
            </p>
            <a href="mailto:support@orphys.ru">
              <span>Написать</span>support@orphys.ru
            </a>
            <a href="tel:+73822413915">
              <span>Позвонить</span>+7 (3822) 41-39-15
            </a>
            <a href="https://orphys.ru/support/?kind=project">
              <span>Через аккаунт ORPHYS</span>Оставить заявку ↗
            </a>
          </div>
        </div>
      </dialog>
    </>
  )
}
