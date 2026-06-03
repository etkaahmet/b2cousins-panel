# B2Cousins · Panel

3 kişilik **atölye yönetim paneli** (PWA — telefona kurulabilir).

## Roller
| Kişi | Rol | Yapar |
|---|---|---|
| Etka | Satış & AI | Sipariş ekle, satış özeti, AI şablon asistanı |
| Abi | Sosyal Medya | Sosyal akış + görevler |
| Büyük Abi | İmalat & Kargo | Üretim kuyruğu, "Hazır"/"Kargola" işaretle |

## Sipariş hattı
Yeni → Üretimde → Hazır → Kargoda → Teslim. Her durum değişiminde **bildirim** düşer ("ÜRÜN HAZIR", "KARGOYA VERİLDİ"). Tarayıcı izni verilirse telefon bildirimi de gelir.

## Dosyalar
`index.html` · `style.css` · `app.js` · `manifest.webmanifest` · `sw.js` · `icons/`

## Yerelde önizleme
```
python3 -m http.server 8090
```
→ `http://localhost:8090`

## Yayın
GitHub Pages: `https://etkaahmet.github.io/b2cousins-panel/`
**Telefona kurmak:** linki Safari/Chrome'da aç → Paylaş → "Ana Ekrana Ekle". Uygulama gibi açılır.

## ⚠️ v1 sınırı — ÖNEMLİ
Şu an veri **her cihazda ayrı** (localStorage). Yani 3 kişi AYNI veriyi canlı görmüyor; her telefon kendi kopyasını tutuyor (demo/tek-cihaz modu).

**3 kişinin aynı veriyi canlı görmesi + kapalıyken gerçek push** için küçük bir backend gerekir:
- **Cloudflare** (Workers + D1/KV) — CF API token gelince bağlarım (zaten bekliyoruz).
- veya **Firebase** (Firestore + Auth + Cloud Messaging) — ~5 dk kurulum, gerçek zamanlı sync + push.

Arayüz + tüm akış hazır; backend takılınca tek noktadan gerçek çok-kullanıcılı olur.

## Düzenleme
- Kişi adları: `app.js` → `USERS`
- Sipariş aşamaları: `app.js` → `STAGES`
- Demo veriyi sıfırla: tarayıcı konsolu → `localStorage.clear()` → yenile
