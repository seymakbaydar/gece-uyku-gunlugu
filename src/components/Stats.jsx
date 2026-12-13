import { useMemo } from 'react'
import { ETIKETLER, uykuDk, eksenDk, EKSEN_BASLANGIC, fmtSure, fmtDK, ondalik, fmtGun } from '../store.js'
import { Puan } from './Rating.jsx'

const ort = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0)
const sapma = (a) => {
  if (a.length < 2) return 0
  const m = ort(a)
  return Math.sqrt(ort(a.map((x) => (x - m) ** 2)))
}
const saate = (eksen) => fmtDK((eksen + EKSEN_BASLANGIC) % 1440)

const HEDEFLER = [360, 390, 420, 450, 480, 510, 540, 570, 600]

export default function Stats({ kayitlar, hedefDk, onHedef, onYeni }) {
  const s = useMemo(() => {
    const sirali = [...kayitlar].sort((a, b) => a.yatis.localeCompare(b.yatis))
    const son7 = sirali.slice(-7)
    const son14 = sirali.slice(-14)
    const sureler7 = son7.map(uykuDk)
    const yatislar = son7.map((k) => eksenDk(k.yatis))
    const kalkislar = son7.map((k) => eksenDk(k.kalkis))
    const puanlilar = sirali.filter((k) => k.puan > 0)
    const hedefTutan = son14.filter((k) => uykuDk(k) >= hedefDk).length

    const etkiler = ETIKETLER.map((e) => {
      const var_ = puanlilar.filter((k) => k.etiketler.includes(e.id))
      const yok = puanlilar.filter((k) => !k.etiketler.includes(e.id))
      return { ...e, nVar: var_.length, nYok: yok.length, ortVar: ort(var_.map((k) => k.puan)), ortYok: ort(yok.map((k) => k.puan)) }
    }).filter((e) => e.nVar >= 2 && e.nYok >= 2)

    const enUzun = sirali.length ? sirali.reduce((a, b) => (uykuDk(b) > uykuDk(a) ? b : a)) : null
    const enKisa = sirali.length ? sirali.reduce((a, b) => (uykuDk(b) < uykuDk(a) ? b : a)) : null
    return {
      son7, son14, ort7: ort(sureler7), yatis: ort(yatislar), kalkis: ort(kalkislar), duzen: sapma(yatislar),
      puan: ort(puanlilar.map((k) => k.puan)), puanN: puanlilar.length, hedefTutan, etkiler, enUzun, enKisa,
      maks: Math.max(hedefDk * 1.25, ...son14.map(uykuDk), 1),
    }
  }, [kayitlar, hedefDk])

  if (!kayitlar.length) {
    return (
      <section className="bos" aria-labelledby="ozet-baslik">
        <h1 id="ozet-baslik">Özet için birkaç gece gerek.</h1>
        <p>Üç dört gece kaydettiğinde ortalama sürenin ve yatış saatinin düzeni burada görünür.</p>
        <div className="eylemler"><button className="btn birincil" onClick={onYeni}>İlk geceyi ekle</button></div>
      </section>
    )
  }

  const fark = s.ort7 - hedefDk
  const W = 640, H = 190, yT = 14, yB = 150
  const n = s.son14.length
  const bw = W / Math.max(n, 7)
  const yDk = (dk) => yB - (dk / s.maks) * (yB - yT)

  return (
    <section aria-labelledby="ozet-baslik">
      <div className="bolum-ust">
        <h1 id="ozet-baslik">Özet</h1>
        <label className="sirala">
          Hedef
          <select value={hedefDk} onChange={(e) => onHedef(Number(e.target.value))}>
            {HEDEFLER.map((h) => <option key={h} value={h}>{fmtSure(h)}</option>)}
          </select>
        </label>
      </div>

      <dl className="rakamlar">
        <div>
          <dt>Son {s.son7.length} gece ortalaması</dt>
          <dd className="buyuk">{Math.floor(s.ort7 / 60)}<small>sa</small> {String(Math.round(s.ort7 % 60)).padStart(2, '0')}<small>dk</small></dd>
          <span className="mono dim">hedefe göre {fark >= 0 ? '+' : '−'}{fmtSure(Math.abs(fark))}</span>
        </div>
        <div>
          <dt>Ortalama yatış · kalkış</dt>
          <dd className="orta mono">{saate(s.yatis)} → {saate(s.kalkis)}</dd>
          <span className="mono dim">son {s.son7.length} gece</span>
        </div>
        <div>
          <dt>Yatış düzeni</dt>
          <dd className="buyuk">±{Math.round(s.duzen)}<small>dk</small></dd>
          <span className="mono dim">{s.son7.length < 3 ? 'en az 3 gece gerekir' : 'yatış saatinin sapması'}</span>
        </div>
        <div>
          <dt>Hedefi tutturdun</dt>
          <dd className="buyuk">{s.hedefTutan}<small>/ {s.son14.length} gece</small></dd>
          <span className="mono dim">son {s.son14.length} geceden</span>
        </div>
        <div>
          <dt>Ortalama kalite</dt>
          <dd className="buyuk">{s.puanN ? ondalik(s.puan) : '–'}</dd>
          {s.puanN > 0 && <Puan deger={Math.round(s.puan)} />}
        </div>
      </dl>

      <div className="grafikler">
        <figure>
          <figcaption>Son {n} gece <span className="mono dim">kesik çizgi: hedef {fmtSure(hedefDk)}</span></figcaption>
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Son ${n} gecenin uyku süreleri, hedef ${fmtSure(hedefDk)}`}>
            <line x1="0" x2={W} y1={yB} y2={yB} stroke="#2c4048" />
            <line x1="0" x2={W} y1={yDk(hedefDk)} y2={yDk(hedefDk)} stroke="#d9694a" strokeDasharray="5 5" />
            {s.son14.map((k, i) => {
              const dk = uykuDk(k)
              const x = i * bw + bw / 2
              const tamam = dk >= hedefDk
              return (
                <g key={k.id}>
                  <rect x={x - 9} y={yDk(dk)} width="18" height={yB - yDk(dk)} rx="2" fill={tamam ? '#e3b768' : '#6f8b93'} />
                  <text x={x} y={yDk(dk) - 5} textAnchor="middle" className="mono" fontSize="10" fill="#f1ebdd">{ondalik(dk / 60)}</text>
                  <text x={x} y={yB + 15} textAnchor="middle" className="mono" fontSize="10" fill="#93a4aa">{new Date(k.kalkis).getDate()}</text>
                </g>
              )
            })}
          </svg>
          <p className="aciklama mono dim">Sarı çubuk hedefi tuttu, gri çubuk tutmadı. Süre, yatakta geçen süreden uykuya dalma süresi çıkarılarak hesaplanır.</p>
        </figure>

        <figure>
          <figcaption>Yaşadıkların ve kalite</figcaption>
          {s.etkiler.length === 0 ? (
            <p className="bos-sonuc">Karşılaştırma için bir etiketin hem olduğu hem olmadığı en az ikişer puanlı gece gerekir.</p>
          ) : (
            <ul className="etki">
              {s.etkiler.map((e) => (
                <li key={e.id}>
                  <span className="ad">{e.ad}</span>
                  <span className="mono">
                    var <b>{ondalik(e.ortVar)}</b> <i>n={e.nVar}</i> · yok <b>{ondalik(e.ortYok)}</b> <i>n={e.nYok}</i>
                  </span>
                </li>
              ))}
            </ul>
          )}
          <p className="aciklama mono dim">Küçük örnek ve kendi notların; bu bir neden-sonuç kanıtı ya da tıbbi değerlendirme değildir.</p>
          {s.enUzun && (
            <p className="aciklama">
              En uzun gece <b>{fmtSure(uykuDk(s.enUzun))}</b> ({fmtGun(s.enUzun.kalkis)}), en kısası <b>{fmtSure(uykuDk(s.enKisa))}</b> ({fmtGun(s.enKisa.kalkis)}).
            </p>
          )}
        </figure>
      </div>
    </section>
  )
}
