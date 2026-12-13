import { useEffect, useState } from 'react'
import Moon from './Moon.jsx'
import { fmtSure, fmtGun, fmtSaat, uykuDk, ondalik } from '../store.js'
import { Puan } from './Rating.jsx'

const selam = () => {
  const s = new Date().getHours()
  if (s >= 5 && s < 12) return 'Günaydın.'
  if (s >= 12 && s < 18) return 'İyi günler.'
  return 'İyi geceler.'
}

const hms = (ms) => {
  const t = Math.max(0, Math.floor(ms / 1000))
  const s = String(Math.floor(t / 3600)).padStart(2, '0')
  const d = String(Math.floor((t % 3600) / 60)).padStart(2, '0')
  const sn = String(t % 60).padStart(2, '0')
  return { sa: s, dk: d, sn }
}

export default function Tonight({ oturum, hedefDk, sonKayit, onYat, onUyan, onIptal, onElle }) {
  const [simdi, setSimdi] = useState(Date.now())
  const yatiyor = Boolean(oturum)

  useEffect(() => {
    if (!yatiyor) return
    const id = setInterval(() => setSimdi(Date.now()), 1000)
    return () => clearInterval(id)
  }, [yatiyor])

  const gecen = yatiyor ? simdi - Date.parse(oturum.yatis) : 0
  const oran = yatiyor ? Math.min(1, gecen / (hedefDk * 60000)) : 0
  const t = hms(gecen)

  useEffect(() => {
    document.title = yatiyor ? `${t.sa}:${t.dk} · Gece` : 'Gece · Uyku günlüğü'
  }, [yatiyor, t.sa, t.dk])

  return (
    <section className="gece" aria-labelledby="gece-baslik">
      <div className="ay-alani">
        <Moon f={yatiyor ? Math.max(0.03, oran) : 0.5} etiket={yatiyor ? `Hedefin yüzde ${Math.round(oran * 100)} kadarı tamam` : 'Yarım ay'} />
        {yatiyor && <p className="mono dim ay-not">hedef {fmtSure(hedefDk)} · ay doldukça hedefe yaklaşıyorsun</p>}
      </div>

      <div className="gece-metin">
        {!yatiyor ? (
          <>
            <h1 id="gece-baslik">{selam()}</h1>
            <p className="lead">Yatarken bir dokunuş, kalkarken bir dokunuş. Gerisini Gece hesaplar.</p>
            <div className="eylemler">
              <button className="btn birincil buyuk" onClick={onYat}>Yatıyorum</button>
              <button className="btn" onClick={onElle}>Dün geceyi elle ekle</button>
            </div>
            {sonKayit && (
              <div className="dun">
                <span className="mono dim etiket">Son kayıt · sabah {fmtGun(sonKayit.kalkis)}</span>
                <div className="dun-satir">
                  <strong>{fmtSure(uykuDk(sonKayit))}</strong>
                  <span className="dim">{fmtSaat(sonKayit.yatis)} → {fmtSaat(sonKayit.kalkis)}</span>
                  <Puan deger={sonKayit.puan} />
                </div>
                <span className="mono dim">hedefe göre {uykuDk(sonKayit) >= hedefDk ? '+' : '−'}{fmtSure(Math.abs(uykuDk(sonKayit) - hedefDk))}</span>
              </div>
            )}
          </>
        ) : (
          <>
            <h1 id="gece-baslik" className="gizli">Uyku sürüyor</h1>
            <span className="mono dim etiket">Yattın · {fmtSaat(oturum.yatis)}</span>
            <div className="sayac mono" role="timer" aria-live="off">
              {t.sa}<i>:</i>{t.dk}<small>{t.sn}</small>
            </div>
            <p className="lead">Sabah uyandığında “Uyandım”a dokun. Süre, yatış ve kalkış saatinden hesaplanır.</p>
            <div className="eylemler">
              <button className="btn birincil buyuk" onClick={onUyan}>Uyandım</button>
              <button className="btn" onClick={onIptal}>Vazgeç</button>
            </div>
            <p className="mono dim">şimdiye dek {ondalik(gecen / 3600000)} saat</p>
          </>
        )}
      </div>
    </section>
  )
}
