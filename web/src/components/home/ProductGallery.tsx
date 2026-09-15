import Image from 'next/image'
import { Reveal } from '@/components/ui/Reveal'

export function ProductGallery() {
  return (
    <section className="section product-gallery">
      <div className="shell">
        <Reveal className="section-heading"><p className="eyebrow">Интерфейс</p><h2>Модель и результаты всегда перед глазами</h2></Reveal>
        <div className="product-gallery__grid">
          <Reveal className="gallery-shot gallery-shot--wide">
            <Image src="/images/mars-oscilloscope.webp" alt="Осциллограммы переходных процессов в СМ МАРС" width={1500} height={806} />
            <div><strong>Анализ сигналов</strong><span>Сопоставляйте результаты в реальном времени</span></div>
          </Reveal>
          <Reveal className="gallery-shot gallery-shot--light" delay={.1}>
            <span className="gallery-shot__theme">Светлая тема</span>
            <Image src="/images/mars-interface.webp" alt="Логическая модель в СМ МАРС" width={1200} height={760} />
            <div><strong>Логические модели</strong><span>Стройте и проверяйте алгоритмы визуально</span></div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
