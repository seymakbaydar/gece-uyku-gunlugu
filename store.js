import { useEffect, useState } from 'react'

// Tarayıcı LocalStorage'ına bağlı basit state kancası.
export function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key)
      return raw ? JSON.parse(raw) : initial
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* depolama dolu ya da kapalı olabilir; uygulama yine çalışır */
    }
  }, [key, value])
  return [value, setValue]
}

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7)

export const ETIKETLER = [
  { id: 'kafein', ad: 'Kafein' },
  { id: 'ekran', ad: 'Ekran' },
  { id: 'spor', ad: 'Spor' },
  { id: 'stres', ad: 'Stres' },
  { id: 'gecyemek', ad: 'Geç yemek' },
]
export const etiketAd = (id) => ETIKETLER.find((e) => e.id === id)?.ad ?? id

// Süre biçimleri (dakika girer)
export const fmtSure = (dk) => {
  const t = Math.max(0, Math.round(dk))
  const s = Math.floor(t / 60)
  const m = t % 60
  return s ? `${s} sa ${String(m).padStart(2, '0')} dk` : `${m} dk`
}
export const fmtSaat = (iso) => new Intl.DateTimeFormat('tr-TR', { hour: '2-digit', minute: '2-digit' }).format(new Date(iso))
export const fmtGun = (iso) => new Intl.DateTimeFormat('tr-TR', { weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(iso))
export const fmtGunUzun = () => new Intl.DateTimeFormat('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())
export const fmtDK = (dk) => `${String(Math.floor(dk / 60) % 24).padStart(2, '0')}:${String(Math.round(dk % 60)).padStart(2, '0')}`
export const ondalik = (n, d = 1) => n.toFixed(d).replace('.', ',')

// Bir kaydın uyku süresi (dk): yatakta geçen süre eksi uykuya dalma süresi.
export const yatakDk = (k) => Math.round((new Date(k.kalkis) - new Date(k.yatis)) / 60000)
export const uykuDk = (k) => Math.max(0, yatakDk(k) - (k.dalma || 0))

// Zaman ekseni: 18:00'dan ertesi gün 12:00'ye (1080 dk). Gece yarısını aşan saatler tek çizgide sıralanır.
export const EKSEN_BASLANGIC = 18 * 60
export const EKSEN_UZUNLUK = 18 * 60
export const eksenDk = (iso) => {
  const d = new Date(iso)
  return (d.getHours() * 60 + d.getMinutes() - EKSEN_BASLANGIC + 1440) % 1440
}

export const gecerli = (yatis, kalkis) => {
  const a = Date.parse(yatis), b = Date.parse(kalkis)
  if (Number.isNaN(a) || Number.isNaN(b)) return 'Tarih ve saatleri doldur.'
  if (b <= a) return 'Kalkış saati yatış saatinden sonra olmalı.'
  if (b - a > 20 * 3600 * 1000) return 'Aralık 20 saatten uzun görünüyor. Tarihleri kontrol et.'
  return ''
}

// İçe aktarılan JSON'u doğrula; bozuk kayıtları ele.
export function temizleKayitlar(liste) {
  if (!Array.isArray(liste)) return null
  return liste
    .filter((k) => k && typeof k === 'object' && !gecerli(k.yatis, k.kalkis))
    .map((k) => ({
      id: String(k.id ?? uid()),
      yatis: new Date(k.yatis).toISOString(),
      kalkis: new Date(k.kalkis).toISOString(),
      dalma: Math.max(0, Math.min(300, Number(k.dalma) || 0)),
      puan: Math.min(5, Math.max(0, Math.round(Number(k.puan) || 0))),
      etiketler: Array.isArray(k.etiketler) ? k.etiketler.filter((e) => ETIKETLER.some((x) => x.id === e)) : [],
      not: String(k.not ?? '').slice(0, 400),
    }))
}
