import Image from 'next/image'

export function HeroWindow() {
  return (
    <figure className="app-window app-window--hero hero__example">
      <div className="hero__example-header">
        <p>Контур охлаждения</p>
        <span>Пример в ORPHYS</span>
      </div>
      <div className="app-window__media">
        <Image
          src="/images/examples/orphys-avo-object-v1.webp"
          alt="Схема контура охлаждения с аппаратом воздушного охлаждения в ORPHYS"
          width={2000}
          height={1200}
          unoptimized
          priority
        />
      </div>
      <figcaption className="hero__example-caption">
        <p>Условия эксперимента</p>
        <dl>
          <div><dt>Уставка температуры</dt><dd>40 °C</dd></div>
          <div><dt>Открытие клапана</dt><dd>100 → 70%</dd></div>
        </dl>
        <span>Сравните, как изменятся выходная температура и расход.</span>
      </figcaption>
    </figure>
  )
}
