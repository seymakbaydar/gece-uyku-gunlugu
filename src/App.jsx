import { useEffect, useRef, useState } from 'react'
import Tonight from './components/Tonight.jsx'
import Ledger from './components/Ledger.jsx'
import Stats from './components/Stats.jsx'
import EntryDialog from './components/EntryDialog.jsx'
import { fmtGunUzun, fmtSure, temizleKayitlar, uid, useLocalStorage, uykuDk } from './store.js'

const SEKMELER = [
  { id: 'gece', ad: 'Bu gece' },
  { id: 'defter', ad: 'Defter' },
  { id: 'ozet', ad: 'Özet' },
]

// Örnek veri: son 12 gece. [yatış saati, kalkış saati, dalma dk, puan, etiketler, not]
const ORNEK_SATIRLAR = [
  [23.5, 7.25, 15, 4, ['spor'], 'Akşam yürüyüşü iyi geldi.'],
  [0.75, 7.5, 25, 2, ['kafein', 'ekran'], 'Geç saatte kahve içtim, uzun süre dönüp durdum.'],
  [23.25, 7.0, 10, 5, [], 'Erken yattım, sabah dinç kalktım.'],
  [1.25, 8.75, 30, 3, ['ekran', 'stres'], 'Sınav stresi vardı.'],
  [0.25, 7.5, 15, 4, [], ''],
  [23.75, 6.75, 20, 3, ['gecyemek'], 'Geç yemek yedim, rahat uyuyamadım.'],
  [0.5, 8.5, 10, 4, ['spor'], 'Hafta sonu, geç kalktım.'],
  [1.5, 9.25, 20, 3, ['ekran'], 'Dizi izledim, vaktin nasıl geçtiğini anlamadım.'],
  [23.0, 6.5, 10, 5, [], ''],
  [0.0, 7.25, 25, 2, ['kafein', 'stres'], ''],
  [23.5, 7.0, 15, 4, ['spor'], ''],
  [0.25, 7.0, 15, 4, [], 'Telefonu erken bıraktım.'],
]
const ORNEK = () =>
  ORNEK_SATIRLAR.map(([y, k, dalma, puan, etiketler, not], i) => {
    const gun = ORNEK_SATIRLAR.length - i // en eski satır en uzak gün
    const taban = new Date(); taban.setHours(0, 0, 0, 0); taban.setDate(taban.getDate() - gun)
    const yat = new Date(taban); yat.setMinutes(Math.round(y * 60) + (y >= 12 ? 0 : 1440))
    const kalk = new Date(taban); kalk.setMinutes(1440 + Math.round(k * 60))
    return { id: uid() + i, yatis: yat.toISOString(), kalkis: kalk.toISOString(), dalma, puan, etiketler, not }
  })

const sekmeOku = () => {
  const h = window.location.hash.replace('#', '')
  return SEKMELER.some((s) => s.id === h) ? h : 'gece'
}

const bosTaslak = () => {
  const k = new Date(); k.setHours(7, 0, 0, 0)
  const y = new Date(k); y.setDate(y.getDate() - 1); y.setHours(23, 30, 0, 0)
  if (k > new Date()) { k.setDate(k.getDate() - 1); y.setDate(y.getDate() - 1) }
  return { yatis: y.toISOString(), kalkis: k.toISOString() }
}

export default function App() {
  const [sekme, setSekme] = useState(sekmeOku)
  const [kayitlar, setKayitlar] = useLocalStorage('gece.kayitlar.v1', [])
  const [ayar, setAyar] = useLocalStorage('gece.ayar.v1', { hedefDk: 420 })
  const [oturum, setOturum] = useLocalStorage('gece.oturum.v1', null)
  const [taslak, setTaslak] = useState(null)
  const [silinecek, setSilinecek] = useState(null)
  const [mesaj, setMesaj] = useState('')
  const dosya = useRef(null)
  const silDlg = useRef(null)

  useEffect(() => {
    const f = () => setSekme(sekmeOku())
    window.addEventListener('hashchange', f)
    return () => window.removeEventListener('hashchange', f)
  }, [])
  useEffect(() => {
    if (!mesaj) return
    const id = setTimeout(() => setMesaj(''), 3200)
    return () => clearTimeout(id)
  }, [mesaj])
  useEffect(() => {
    const d = silDlg.current
    if (silinecek && !d.open) d.showModal()
    if (!silinecek && d.open) d.close()
  }, [silinecek])

  const git = (id) => { window.location.hash = id }
  const sonKayit = [...kayitlar].sort((a, b) => b.yatis.localeCompare(a.yatis))[0]

  const kaydet = (k) => {
    if (k.id) {
      setKayitlar((l) => l.map((x) => (x.id === k.id ? k : x)))
      setMesaj('Kayıt güncellendi.')
    } else {
      setKayitlar((l) => [{ ...k, id: uid() }, ...l])
      setMesaj(`Kaydedildi: ${fmtSure(uykuDk(k))} uyku.`)
      setOturum(null)
    }
    setTaslak(null)
  }

  const disaAktar = () => {
    const blob = new Blob([JSON.stringify({ uygulama: 'gece', surum: 1, hedefDk: ayar.hedefDk, kayitlar }, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `gece-defter-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const iceAktar = async (e) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    try {
      const veri = JSON.parse(await f.text())
      const temiz = temizleKayitlar(Array.isArray(veri) ? veri : veri.kayitlar)
      if (!temiz) throw new Error()
      const mevcut = new Set(kayitlar.map((k) => k.id))
      const yeni = temiz.filter((k) => !mevcut.has(k.id))
      setKayitlar((l) => [...yeni, ...l])
      setMesaj(`${yeni.length} kayıt içe aktarıldı.`)
    } catch {
      setMesaj('Dosya okunamadı. Gece dışa aktarımı olan bir JSON seç.')
    }
  }

  return (
    <>
      <a className="atla" href="#icerik" onClick={(e) => { e.preventDefault(); document.getElementById('icerik').focus() }}>İçeriğe geç</a>
      <header className="ust">
        <a className="marka" href="#gece" aria-label="Gece, ana sayfa">
          gece
          <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M19 3a13 13 0 1 0 10 21A10.500 10.500 0 0 1 19 3z" /></svg>
        </a>
        <nav aria-label="Ana gezinme">
          {SEKMELER.map((s, i) => (
            <a key={s.id} href={`#${s.id}`} aria-current={sekme === s.id ? 'page' : undefined} onClick={(e) => { e.preventDefault(); git(s.id) }}>
              <span className="mono">{String(i + 1).padStart(2, '0')}</span> {s.ad}
              {s.id === 'defter' && kayitlar.length > 0 && <sup className="mono">{kayitlar.length}</sup>}
            </a>
          ))}
        </nav>
        <span className="tarih-ust mono">{fmtGunUzun()}</span>
      </header>

      <main id="icerik" tabIndex="-1">
        {sekme === 'gece' && (
          <Tonight
            oturum={oturum}
            hedefDk={ayar.hedefDk}
            sonKayit={sonKayit}
            onYat={() => setOturum({ yatis: new Date().toISOString() })}
            onUyan={() => setTaslak({ yatis: oturum.yatis, kalkis: new Date().toISOString() })}
            onIptal={() => setOturum(null)}
            onElle={() => setTaslak(bosTaslak())}
          />
        )}
        {sekme === 'defter' && (
          <Ledger
            kayitlar={kayitlar}
            hedefDk={ayar.hedefDk}
            onYeni={() => setTaslak(bosTaslak())}
            onDuzenle={(k) => setTaslak(k)}
            onSil={(k) => setSilinecek(k)}
            onOrnek={() => { setKayitlar(ORNEK()); setMesaj('Örnek kayıtlar yüklendi. İstediğin zaman silebilirsin.') }}
          />
        )}
        {sekme === 'ozet' && <Stats kayitlar={kayitlar} hedefDk={ayar.hedefDk} onHedef={(h) => setAyar({ ...ayar, hedefDk: h })} onYeni={() => git('defter')} />}
      </main>

      <footer className="alt">
        <p>Veriler bu tarayıcıda, LocalStorage içinde durur; sunucuya hiçbir şey gönderilmez. Gece tıbbi bir araç değildir.</p>
        <div>
          <button className="metin" onClick={disaAktar} disabled={!kayitlar.length}>Dışa aktar (JSON)</button>
          <button className="metin" onClick={() => dosya.current.click()}>İçe aktar</button>
          <input ref={dosya} type="file" accept="application/json,.json" hidden onChange={iceAktar} />
        </div>
      </footer>

      <EntryDialog taslak={taslak} onKapat={() => setTaslak(null)} onKaydet={kaydet} />

      <dialog ref={silDlg} className="dlg kucuk" onClose={() => setSilinecek(null)}>
        {silinecek && (
          <form method="dialog">
            <h2>Bu geceyi sil?</h2>
            <p>{fmtSure(uykuDk(silinecek))} uyku kaydı. Bu işlem geri alınamaz.</p>
            <footer>
              <button className="btn" value="iptal">Vazgeç</button>
              <button className="btn tehlike-dolu" value="sil" onClick={() => { setKayitlar((l) => l.filter((x) => x.id !== silinecek.id)); setMesaj('Kayıt silindi.') }}>Sil</button>
            </footer>
          </form>
        )}
      </dialog>

      <div className="toast" role="status" aria-live="polite">{mesaj}</div>
    </>
  )
}
