import { useMemo, useState } from 'react'
import { ETIKETLER, etiketAd, fmtGun, fmtSaat, fmtSure, uykuDk, eksenDk, EKSEN_UZUNLUK, yatakDk } from '../store.js'
import { Puan } from './Rating.jsx'

const SAATLER = [18, 21, 0, 3, 6, 9, 12]

function Serit({ k, hedefDk }) {
  const sol = (eksenDk(k.yatis) / EKSEN_UZUNLUK) * 100
  const gen = Math.min((yatakDk(k) / EKSEN_UZUNLUK) * 100, 100 - sol)
  const dalma = Math.min(((k.dalma || 0) / EKSEN_UZUNLUK) * 100, gen)
  return (
    <div className="serit" aria-hidden="true">
      {SAATLER.map((s, i) => <i key={s} className="izgara" style={{ left: `${(i / 6) * 100}%` }} />)}
      <span className="bar" style={{ left: `${sol}%`, width: `${gen}%` }}>
        <span className="dalma" style={{ width: `${gen ? (dalma / gen) * 100 : 0}%` }} />
      </span>
    </div>
  )
}

export default function Ledger({ kayitlar, hedefDk, onYeni, onDuzenle, onSil, onOrnek }) {
  const [ara, setAra] = useState('')
  const [etiket, setEtiket] = useState('hepsi')
  const [sira, setSira] = useState('yeni')

  const liste = useMemo(() => {
    const q = ara.trim().toLocaleLowerCase('tr')
    return kayitlar
      .filter((k) => (etiket === 'hepsi' ? true : k.etiketler.includes(etiket)))
      .filter((k) => !q || k.not.toLocaleLowerCase('tr').includes(q))
      .sort((a, b) =>
        sira === 'eski' ? a.yatis.localeCompare(b.yatis)
        : sira === 'uzun' ? uykuDk(b) - uykuDk(a)
        : sira === 'puan' ? b.puan - a.puan || b.yatis.localeCompare(a.yatis)
        : b.yatis.localeCompare(a.yatis))
  }, [kayitlar, ara, etiket, sira])

  if (!kayitlar.length) {
    return (
      <section className="bos" aria-labelledby="defter-baslik">
        <h1 id="defter-baslik">Defter henüz boş.</h1>
        <p>“Bu gece” ekranından yatarken ve kalkarken dokunabilir ya da geçmiş bir geceyi elle ekleyebilirsin. Veriler yalnızca bu tarayıcıda durur.</p>
        <div className="eylemler">
          <button className="btn birincil" onClick={onYeni}>İlk geceyi ekle</button>
          <button className="btn" onClick={onOrnek}>Örnek kayıtları yükle</button>
        </div>
      </section>
    )
  }

  return (
    <section aria-labelledby="defter-baslik">
      <div className="bolum-ust">
        <h1 id="defter-baslik">Defter <span className="mono dim">{kayitlar.length} gece</span></h1>
        <button className="btn birincil" onClick={onYeni}>Gece ekle</button>
      </div>

      <div className="suzgec">
        <input type="search" aria-label="Notlarda ara" placeholder="Notlarda ara" value={ara} onChange={(e) => setAra(e.target.value)} />
        <label className="sirala">
          Sıra
          <select value={sira} onChange={(e) => setSira(e.target.value)}>
            <option value="yeni">En yeni</option>
            <option value="eski">En eski</option>
            <option value="uzun">En uzun uyku</option>
            <option value="puan">En yüksek puan</option>
          </select>
        </label>
        <div className="turler" role="group" aria-label="Etikete göre süz">
          <button className={etiket === 'hepsi' ? 'on' : ''} onClick={() => setEtiket('hepsi')}>Hepsi</button>
          {ETIKETLER.map((e) => (
            <button key={e.id} className={etiket === e.id ? 'on' : ''} onClick={() => setEtiket(e.id)}>{e.ad}</button>
          ))}
        </div>
      </div>

      <div className="eksen-baslik" aria-hidden="true">
        <span />
        <div className="eksen mono">{SAATLER.map((s) => <span key={s}>{String(s).padStart(2, '0')}</span>)}</div>
        <span />
      </div>

      {liste.length === 0 ? (
        <p className="bos-sonuc">Bu süzgece uyan kayıt yok.</p>
      ) : (
        <ol className="defter">
          {liste.map((k) => {
            const dk = uykuDk(k)
            return (
              <li key={k.id} className="satir">
                <div className="tarih">
                  <span className="gun">{fmtGun(k.kalkis)}</span>
                  <span className="mono dim">{fmtSaat(k.yatis)} → {fmtSaat(k.kalkis)}</span>
                </div>
                <div className="orta">
                  <Serit k={k} hedefDk={hedefDk} />
                  <div className="sure-satiri">
                    <strong className={dk >= hedefDk ? 'tamam' : ''}>{fmtSure(dk)}</strong>
                    {k.dalma > 0 && <span className="mono dim">dalma {k.dalma} dk</span>}
                    <Puan deger={k.puan} />
                    {k.etiketler.map((e) => <span key={e} className="chip">{etiketAd(e)}</span>)}
                  </div>
                  {k.not && <p className="not">{k.not}</p>}
                </div>
                <div className="islem">
                  <button className="metin" onClick={() => onDuzenle(k)}>Düzenle</button>
                  <button className="metin tehlike" onClick={() => onSil(k)}>Sil</button>
                </div>
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}
