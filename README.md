# Bütçe Takip: Kişisel Harcama ve Gelir Defteri

**Canlı Demo:** https://alacran-8.github.io/butce-takip/

[![Test](https://github.com/alacran-8/butce-takip/actions/workflows/test.yml/badge.svg)](https://github.com/alacran-8/butce-takip/actions/workflows/test.yml)

Aylık gelir ve giderlerini kategorilere göre kaydetmeni, harcama limitini takip etmeni ve verilerini Excel uyumlu CSV olarak dışa aktarmanı sağlayan, harici kütüphane gerektirmeyen bir web uygulaması.

## Ekran Görüntüleri

| Açık tema | Koyu tema | Mobil |
| --- | --- | --- |
| ![Açık tema](docs/acik-masaustu.png) | ![Koyu tema](docs/koyu-masaustu.png) | <img src="docs/mobil.png" alt="Mobil görünüm" width="220"> |

## Özellikler

- **Gelir ve Gider Yönetimi:** Tarih, tutar, açıklama ve kategori bazlı işlem ekleme, düzenleme ve silme.
- **Geri Al (Undo) Desteği:** İşlem silme veya dönem temizleme işlemlerini bildirim üzerinden tek tıkla geri alma.
- **Aylık Bütçe Limiti:** Seçili ay için harcama limiti belirleme, kullanım yüzdesini ve kalan tutarı takip etme.
- **Dönem Özeti ve Tasarruf Oranı:** Net bakiye, toplam gelir, toplam gider ve gelir varken otomatik tasarruf oranı hesaplaması.
- **Etkileşimli Kategori Dağılımı:** Giderlerin kategorilere göre oranlarını görme ve kategoriye tıklayarak listeyi anında filtreleme.
- **Arama ve URL Filtreleri:** Ay, işlem türü, kategori ve metin arama filtrelerini tarayıcı adres çubuğu ile senkronize tutma.
- **Kalıcı Veri (`localStorage`):** Sayfa yenilense bile işlemler, bütçe limitleri ve tema tercihi tarayıcıda saklanır.
- **CSV Dışa Aktarma:** Türkçe karakterlerin Excel'de düzgün açılması için UTF-8 BOM destekli CSV indirimi.
- **Açık ve Koyu Tema:** Menekşe vurgulu, WCAG AA kontrast standartlarına göre ayarlanmış açık/koyu tema.
- **Mobil Uyumlu:** 375 px genişliğe kadar yatay taşma olmadan çalışır, tüm dokunma hedefleri en az 44 px'dir.

## Kullanılan Teknolojiler ve Teknik Kararlar

- **HTML5, CSS3, Vanilla JavaScript (ES6+):** Framework bağımlılığı olmadan temel web teknolojilerine hakimiyeti göstermek ve sıfır kurulumla çalışabilmek için tercih edildi.
- **Erişilebilirlik (A11y):** Klavye ile tam gezinme, skip link, görünür `:focus-visible` halkaları, alan bazlı hata bildirimleri ve `prefers-reduced-motion` desteği eklendi.
- **XSS Güvenliği:** Kullanıcı girdileri `innerHTML` yerine DOM düğümleri ve `textContent` ile işlenerek olası script enjeksiyonları önlendi.
- **Yerelleştirme:** Para birimi ve tarih gösterimlerinde `Intl.NumberFormat("tr-TR")` ve `Intl.DateTimeFormat("tr-TR")` kullanıldı.

## Testler

Playwright ile masaüstü ve mobil görünümde 11 uçtan uca senaryo (22 çalıştırma) test edilir: işlem ekleme, doğrulama, silme/geri alma, düzenleme, kalıcılık, filtre, tema, yatay taşma ve dokunma hedefi boyutu. Testler GitHub Actions ile her gönderimde çalışır.

```bash
npm install
npx playwright install chromium
npm test
```

## Proje Yapısı

```text
butce-takip/
├── index.html      # Semantik uygulama iskeleti
├── styles.css      # Açık/koyu tema değişkenleri ve responsive tasarım
├── app.js          # Durum yönetimi, bütçe limiti, düzenleme, geri al ve CSV
├── tests/          # Playwright senaryoları ve ekran görüntüsü betiği
├── docs/           # README ekran görüntüleri
└── .github/        # CI iş akışı
```

## Kurulum ve Çalıştırma

Herhangi bir paket kurulumuna gerek yoktur:

```bash
git clone https://github.com/alacran-8/butce-takip.git
cd butce-takip
```

Ardından `index.html` dosyasını tarayıcıda açabilir veya VS Code **Live Server** eklentisi ile çalıştırabilirsin.

## GitHub Pages ile Canlı Yayınlama

1. Repoyu GitHub hesabına yükle.
2. Repo sayfasında **Settings -> Pages** bölümüne gir.
3. **Branch** olarak `main` ve `/ (root)` seçip kaydet.
4. Birkaç dakika içinde uygulaman `https://alacran-8.github.io/butce-takip/` adresinde canlı olarak yayına girer.

## Geliştirme Fikirleri (Sonraki Adımlar)

- [ ] JSON yedeği alma ve geri yükleme (Import / Export)
- [ ] Tekrarlayan aylık gelir ve gider şablonları
- [ ] Birden fazla ay arası harcama karşılaştırma görünümü
