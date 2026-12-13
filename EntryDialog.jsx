import { useEffect, useRef, useState } from 'react'
import { ETIKETLER, fmtSure, gecerli, yatakDk } from '../store.js'
import { PuanSec } from './Rating.jsx'

const yerel = (d) => {
  const z = new Date(d)
  z.setMinutes(z.getMinutes() - z.getTimezoneOffset())
  return z.toISOString().slice(0, 16)
}

export default function EntryDialog({ taslak, onKapat, onKaydet }) {
  const ref = useRef(null)
  const [f, setF] = useState(null)
  const [hata, setHata] = useState('')

  useEffect(() => {
    const d = ref.current
    if (taslak) {
      setF({
        id: taslak.id ?? null,
        yatis: yerel(taslak.yatis),
        kalkis: yerel(taslak.kalkis),
        dalma: taslak.dalma ?? 15,
        puan: taslak.puan ?? 0,
        etiketler: taslak.etiketler ?? [],
        not: taslak.not ?? '',
      })
      setHata('')
      if (!d.open) d.showModal()
    } else if (d.open) d.close()
  }, [taslak])

  if (!f) return <dialog ref={ref} className="dlg" onClose={onKapat} />

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const sec = (id) => setF({ ...f, etiketler: f.etiketler.includes(id) ? f.etiketler.filter((x) => x !== id) : [...f.etiketler, id] })
  const yok = gecerli(f.yatis, f.kalkis)
  const onizleme = !yok ? Math.max(0, yatakDk({ yatis: f.yatis, kalkis: f.kalkis }) - (Number(f.dalma) || 0)) : null

  const gonder = (e) => {
    e.preventDefault()
    if (yok) return setHata(yok)
    onKaydet({
      id: f.id,
      yatis: new Date(f.yatis).toISOString(),
      kalkis: new Date(f.kalkis).toISOString(),
      dalma: Math.max(0, Math.min(300, Number(f.dalma) || 0)),
      puan: f.puan,
      etiketler: f.etiketler,
      not: f.not.trim(),
    })
  }

  return (
    <dialog ref={ref} className="dlg" onClose={onKapat} onClick={(e) => e.target === ref.current && ref.current.close()}>
      <form onSubmit={gonder} method="dialog" noValidate>
        <header>
          <h2>{f.id ? 'Kaydı düzenle' : 'Geceyi kaydet'}</h2>
          <button type="button" className="metin" onClick={() => ref.current.close()}>Kapat</button>
        </header>

        <div className="alan-satir">
          <label>Yattım<input type="datetime-local" value={f.yatis} onChange={set('yatis')} required /></label>
          <label>Kalktım<input type="datetime-local" value={f.kalkis} onChange={set('kalkis')} required /></label>
        </div>

        <div className="alan-satir">
          <label>
            Uykuya dalma (dk)
            <input type="number" min="0" max="300" step="5" inputMode="numeric" value={f.dalma} onChange={set('dalma')} />
          </label>
          <div className="onizleme">
            <span className="etiket">Uyku süresi</span>
            <strong className="mono">{onizleme === null ? '–' : fmtSure(onizleme)}</strong>
          </div>
        </div>

        <div className="etiket">
          Uyku kalitesi
          <PuanSec deger={f.puan} onChange={(p) => setF({ ...f, puan: p })} />
        </div>

        <fieldset className="etiketler">
          <legend className="etiket">O gün yaşadıkların</legend>
          <div>
            {ETIKETLER.map((e) => (
              <button key={e.id} type="button" aria-pressed={f.etiketler.includes(e.id)} className={f.etiketler.includes(e.id) ? 'on' : ''} onClick={() => sec(e.id)}>
                {e.ad}
              </button>
            ))}
          </div>
        </fieldset>

        <label>
          Not
          <textarea rows="3" maxLength={400} value={f.not} onChange={set('not')} placeholder="Gece uyandın mı, rüya hatırlıyor musun, sabah nasıl hissettin?" />
        </label>

        {hata && <p className="hata" role="alert">{hata}</p>}

        <footer>
          <button type="button" className="btn" onClick={() => ref.current.close()}>Vazgeç</button>
          <button type="submit" className="btn birincil">{f.id ? 'Güncelle' : 'Kaydet'}</button>
        </footer>
      </form>
    </dialog>
  )
}
