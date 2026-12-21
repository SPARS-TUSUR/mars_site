import demos from '../../../public/gas/demos.json'
import studies from '../../../public/gas/studies.json'

export function GasStudies({ videos = false }: { videos?: boolean }) {
  if (videos) return <section className="gas-studies" aria-label="Демонстрации ORPHYS">
    {demos.map(({id,category,title,duration,result}) => (
      <article key={id} className="study">
        <video controls playsInline preload="metadata" aria-label={title} poster={`/images/home/${id}.webp`} src={`/images/home/${id}.mp4`} />
        <div className="study-copy">
          <p className="eyebrow">{category} · {duration}</p>
          <h2>{title}</h2>
          <p>{result}</p>
        </div>
      </article>
    ))}
  </section>
  return <section className="gas-studies" aria-label="Расчётные модели">
    {studies.map(({ id, title, description, rows, duration }) => {
      const file = '/gas/' + id
      return <article className={id === 'air' ? 'study study-live' : 'study'} key={id}>
        <video controls playsInline preload="metadata" aria-label={title} poster={file + (id === 'air' ? '.webp' : '-scheme.webp')} src={file + '.mp4'} />
        <div className="study-copy">
          <p className="eyebrow">{(id === 'air' ? 'Управление АВО' : 'Подготовка газа') + ' · ' + duration}</p>
          <h2>{title}</h2>
          <p>{description}</p>

            {rows.length > 0 && <details><summary>Сравнение с Aspen HYSYS V15</summary>
              <table><thead><tr><th>Показатель</th><th>ORPHYS</th><th>HYSYS</th></tr></thead>
              <tbody>{rows.map(([name, value, ref]) => <tr key={name}><th scope="row">{name}</th><td>{value}</td><td>{ref}</td></tr>)}</tbody></table>
              <p>Стационарный расчёт по уравнению Пенга — Робинсона. Значения округлены для указанного режима.</p>
            </details>}
            <a href={file + '.mars-lab.json'} download={id + '.mars-lab.json'}>Скачать схему ORPHYS ↓</a>

        </div>
      </article>
    })}
  </section>
}
