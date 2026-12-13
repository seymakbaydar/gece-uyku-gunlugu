# Gece

Uyku günlüğü. Yatarken bir dokunuş, kalkarken bir dokunuş; Gece süreyi hesaplar, kaydı deftere işler ve haftalık düzeni gösterir. Veriler yalnızca tarayıcında kalır.

![Bu gece ekranı](docs/01-bu-gece.png)

| Defter | Özet |
| --- | --- |
| ![Defter](docs/02-defter.png) | ![Özet](docs/03-ozet.png) |

**Canlı demo:** [https://gece-uyku-gunlugu.netlify.app/](https://gece-uyku-gunlugu.netlify.app/) (Netlify / Vercel)
**Depo:** [https://github.com/seymakbaydar/gece-uyku-gunlugu](https://github.com/seymakbaydar/gece-uyku-gunlugu) (GitHub, public)

## Özellikler

- "Yatıyorum" ile oturum başlar; sayaç ve dolan ay hedefe yaklaşmayı gösterir. Oturum sayfa yenilense de kaybolmaz (başlangıç zamanı saklanır).
- "Uyandım" ile kayıt formu açılır: yatış/kalkış saati, uykuya dalma süresi, 1-5 kalite puanı (ay evreleri), etiketler (kafein, ekran, spor, stres, geç yemek) ve not. Geçmiş geceler elle de eklenebilir.
- Defter: kayıt ekleme, düzenleme, silme; notlarda arama, etikete göre süzme, sıralama. Her satırda 18:00-12:00 zaman çizelgesinde yatış-kalkış çubuğu.
- Özet: son 7 gece ortalaması, ortalama yatış/kalkış, yatış düzeni (standart sapma), hedefi tutturma, kalite ortalaması, son 14 gece grafiği, etiketli ve etiketsiz gecelerin puan karşılaştırması (küçük örnek uyarısıyla).
- Hedef süre ayarlanabilir (varsayılan 7 saat; yetişkinler için AASM ve Uyku Araştırma Derneği önerisi en az 7 saattir).
- LocalStorage ile saklama; JSON dışa/içe aktarma (bozuk kayıtlar ayıklanır).
- Klavye ile kullanılabilir, `prefers-reduced-motion` ve mobil ekranlara uyumlu.

Gece tıbbi bir araç değildir; uyku bozukluğunu teşhis etmez.

## Teknolojiler

React 19, Vite 7, saf CSS, LocalStorage. Yazı tipleri `@fontsource` ile paketin içinden gelir; dış istek yapılmaz.

## Kurulum

```bash
npm install
npm run dev      # geliştirme sunucusu
npm run build    # dist/ klasörüne üretim çıktısı
npm run preview  # üretim çıktısını yerelde dene
```

`dist/` klasörü olduğu gibi Netlify, Vercel ya da GitHub Pages'e yüklenebilir (`base: './'` ayarlı).

## Proje yapısı

```
src/
  App.jsx               sekmeler, kayıt ekleme/silme, içe-dışa aktarma, örnek veri
  store.js              LocalStorage kancası, süre hesabı, biçimlendirme, JSON doğrulama
  components/
    Tonight.jsx         yatıyorum/uyandım ekranı ve sayaç
    Moon.jsx            SVG ay (aydınlık oranı) ve puan simgeleri
    Ledger.jsx          defter listesi, arama/süzgeç, zaman çizelgesi
    EntryDialog.jsx     kayıt formu (<dialog>)
    Stats.jsx           özet ve SVG grafikler
    Rating.jsx          ay evresi ile puan
```

## Yapay zeka nasıl kullanıldı

Bu proje Claude (Anthropic) ile birlikte geliştirildi.

1. **Planlama:** Fikir, ekranlar ve veri modeli (`kayıt: yatış, kalkış, dalma süresi, puan, etiketler, not`) yapay zekayla birlikte kararlaştırıldı.
2. **Kod üretimi:** React bileşenleri, süre hesabı ve CSS taslağı Claude tarafından yazıldı.
3. **Doğrulama:** Üretim derlemesi tarayıcıda denendi: yatıyorum, uyandım, kayıt, defter ve özet akışı çalıştırıldı. Bulunan sorunlar düzeltildi: örnek veride varsayılan 8 saatlik hedef "hedefi tutturdun 0/12" gösteriyordu, hedef 7 saate çekildi; gece yarısından sonra yatışlarda kayıt günü karışıyordu, kayıtlar uyanılan güne göre gösterilir oldu.
4. **Tasarım:** Renk paleti, yazı tipi seçimi ve yerleşim yapay zeka önerisiyle belirlendi, hazır bir arayüz şablonu kullanılmadı.

Hazırlayan: Şeyma Baydar

## Bilinen sınırlar

- Veriler cihaza özeldir; cihazlar arası eşitleme yoktur (JSON ile elle taşınır).
- JSON içe aktarma, düzenleme ve silme akışları elle uçtan uca denenmedi; kayıt, defter ve özet akışı denendi.
- Etiket karşılaştırması küçük örneklemdedir ve neden-sonuç göstermez.
