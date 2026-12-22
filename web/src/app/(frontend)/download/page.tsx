import { DownloadForm } from '@/components/download/DownloadForm'

export default function DownloadPage() {
  return <main className="page download-page"><div className="shell download-page__layout"><header><p className="eyebrow">Дистрибутив</p><h1>Получить ORPHYS</h1><p>Выберите платформу и заполните анкету. Загрузка начнётся автоматически.</p><div className="download-page__release"><span>Платформа</span><strong>Windows · x64</strong><small>Актуальная версия выбирается администратором</small></div></header><DownloadForm /></div></main>
}
