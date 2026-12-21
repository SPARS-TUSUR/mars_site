import rc from './rc.json'
import mechanical from './mechanical.json'

function Trace({lines, label, end}: {lines: string[], label: string, end: string}){
 return <figure className="ox-trace">
  <figcaption>{label}</figcaption>
  <svg viewBox="0 0 600 150" role="img" aria-label={label}>
   <path d="M0 6H600M0 70H600M0 134H600M150 0V150M300 0V150M450 0V150" stroke="#264253"/>
   <polyline points={lines[0]} fill="none" stroke="#45dafa" strokeWidth="5"/>
   <polyline points={lines[1]} fill="none" stroke="#f8fcff" strokeDasharray="8 8" strokeWidth="2"/>
  </svg>
  <div><span>0</span><span>{end}</span></div>
 </figure>
}
const values = [
  ['Давление паров нефти по Рейду, кПа', '38.280', '38.357'],
  ['Мощность печи, кВт', '0', '0'],
  ['Мощность насоса P-100, кВт', '259.900', '259.914'],
  ['Потери тепла в ННП, кВт', '836.868', '836.945'],
  ['Нагрузка теплообменника E-101, кВт', '1437.081', '1435.987'],
  ['Давление на выходе ННП, МПа', '3.65973', '3.65993'],
  ['Давление УКПГ, МПа', '0.99825', '0.99851'],
  ['Потери тепла в ГБТ, кВт', '896.593', '898.148'],
]
const rows = values.map(([label,base,test])=>{
  const diff = Number(test)-Number(base)
  return [label,base,test,diff.toFixed(base.split('.')[1]?.length||0), Number(base)?(100*diff/Number(base)).toFixed(4):'—'].map((cell,i)=>i?cell.replace('.',','):cell)
})
const header = ['Показатель','HYSYS','ORPHYS','Разность','Δ, %']
const csv = [header,...rows].map(row=>row.join(';')).join('\r\n')
export default function Verification(){
 return <main className="shell ox-ver">
   <p className="eyebrow">Проверка расчётов</p>
   <h1>Сравнение с Aspen HYSYS V14</h1>
   <p>Одна рабочая точка установки подготовки нефти и газа. В таблице приведены восемь показателей стационарного расчёта.</p>
   <div className="ox-data" tabIndex={0} role="region" aria-label="Сравнительная таблица"><table>
     <thead><tr>{header.map(x=><th key={x} scope="col">{x}</th>)}</tr></thead>
     <tbody>{rows.map(([name,...nums])=><tr key={name}><th scope="row">{name}</th>{nums.map((n,i)=><td key={i}>{n}</td>)}</tr>)}</tbody>
   </table></div>
   <a className="ox-more" download="ORPHYS-HYSYS.csv" href={'data:text/csv;charset=utf-8,%EF%BB%BF'+encodeURIComponent(csv)}>Скачать таблицу · CSV ↓</a>
   <h2>Как читать результаты</h2>
   <p>Разность равна значению ORPHYS за вычетом HYSYS в единицах строки. Для последнего столбца делим разность на значение HYSYS и умножаем на 100. При нулевой мощности печи процент не определён.</p>
   <p>Наибольшее относительное расхождение в этой выборке приходится на давление паров нефти по Рейду (0,2011 %). Для насоса P-100, теплообменника E-101 и давления УКПГ модуль отклонения меньше 0,08 %.</p>
   <h2>Границы сравнения</h2>
   <p>Сопоставлены расчёты двух программ в одном режиме. Эти данные не определяют точность других моделей, переходных процессов и прогнозов для реальной установки. Для проверки другого режима нужны его состав сырья, граничные условия и настройки оборудования.</p>
   <a className="ox-more" href="/#workflow">Исследовать динамику на отдельной модели колонны →</a>
   <h2>Проверка по аналитическим решениям</h2>
   <p>Два отдельных расчёта ядра ORPHYS версии 1aaef6ae. Голубая линия показывает расчёт, белый пунктир — аналитическое решение. В этом масштабе линии практически совпадают. В CSV сохранены выборки, максимумы вычислены по всем точкам.</p>
   <div className="ox-checks">
    <article>
     <Trace lines={rc} label="Заряд конденсатора · 0 → 5 В" end="10 мс"/>
     <h3>Электрическая цепь</h3>
     <p>Через 2 мс подали 5 В на RC-цепь с сопротивлением 1 кОм и ёмкостью 1 мкФ. После включения напряжение равно 5(1 − exp(−t / 1 мс)), где t отсчитывается от подачи напряжения.</p>
     <p>Максимальная разница по напряжению — 0,258 мВ. Расчёт adaptive_be, SciPy LU, 5 410 точек.</p>
     <a className="ox-more" href="/rc.csv" download>Напряжение · CSV ↓</a>
    </article>
    <article>
     <Trace lines={mechanical} label="Смещение груза · от 1 м до −0,33 м" end="1 с"/>
     <h3>Пружина с демпфером</h3>
     <p>Груз массой 1 кг отпустили с начальным смещением 1 м без начальной скорости. Жёсткость пружины 4 Н/м, коэффициент демпфирования 0,2 Н·с/м.</p>
     <p>Максимальная разница по координате — 0,174 мкм. Расчёт Rust General DAE, 1 006 точек.</p>
     <a className="ox-more" href="/mechanical.csv" download>Смещение и скорость · CSV ↓</a>
    </article>
   </div>
 </main>
}
