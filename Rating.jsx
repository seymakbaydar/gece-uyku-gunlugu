import { MiniAy } from './Moon.jsx'

const ADLAR = ['', 'Çok kötü', 'Kötü', 'Orta', 'İyi', 'Çok iyi']

export function Puan({ deger }) {
  if (!deger) return <span className="puan yok mono dim">puansız</span>
  return (
    <span className="puan" role="img" aria-label={`5 üzerinden ${deger}: ${ADLAR[deger]}`}>
      <MiniAy n={deger} />
      <span className="mono">{deger}/5</span>
    </span>
  )
}

export function PuanSec({ deger, onChange }) {
  return (
    <div className="puan-sec" role="radiogroup" aria-label="Uyku kalitesi">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={deger === n}
          className={deger === n ? 'on' : ''}
          onClick={() => onChange(deger === n ? 0 : n)}
        >
          <MiniAy n={n} />
          <span>{ADLAR[n]}</span>
        </button>
      ))}
    </div>
  )
}
