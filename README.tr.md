<div align="center">

<p><a href="README.md">English</a> · <strong>Türkçe</strong></p>

# ForMethods

**Python 3.12, C++20, JavaScript (ES2024), C# 14 (.NET 10), HTML ve CSS için %100 tarayıcı içinde çalışan etkileşimli programlama öğrenme ve referans platformu.**

<p>
  <a href="https://egun.dev/formethods"><strong>Canlı Demo</strong></a> ·
  <a href="SECURITY.md"><strong>Güvenlik</strong></a> ·
  <a href="CONTRIBUTING.md"><strong>Katkıda Bulun</strong></a> ·
  <a href="https://www.patreon.com/cw/ErenGun/membership"><strong>Patreon'da Destek Ol</strong></a>
</p>

<p>
  <a href="https://egun.dev/formethods"><img src="https://img.shields.io/badge/Canlı-egun.dev%2Fformethods-0EA5E9?style=flat-square" alt="Canlı Demo" /></a>
  <img src="https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Runtime-WebAssembly-654FF0?style=flat-square&logo=webassembly&logoColor=white" alt="WebAssembly" />
  <img src="https://img.shields.io/badge/Konu-936-10B981?style=flat-square" alt="936 Konu" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/Lisans-PolyForm_Noncommercial_1.0.0-F59E0B?style=flat-square" alt="Lisans: PolyForm Noncommercial 1.0.0" /></a>
  <a href="https://www.patreon.com/cw/ErenGun/membership"><img src="https://img.shields.io/badge/Patreon-Kahve_Ismarla-FF424D?style=flat-square&logo=patreon&logoColor=white" alt="Patreon'da Destek Ol" /></a>
</p>

<br />

<a href="https://egun.dev/formethods">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/hero-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="docs/screenshots/hero-light.png" />
    <img src="docs/screenshots/hero-dark.png" alt="ForMethods ana çalışma alanı: 6 teknoloji merkezi, canlı önizleme ve arama" width="100%" />
  </picture>
</a>

</div>

---

ForMethods; Next.js App Router, React 19, TypeScript ve kendi sunucusunda barındırılan tarayıcı-içi çalışma ortamlarıyla geliştirilmiştir ve **[`https://egun.dev/formethods`](https://egun.dev/formethods)** adresinde yayındadır. **Hesap, veritabanı, üçüncü parti analitik veya harici kod çalıştırma/yapay zeka servisi yoktur** — ilerleme, favoriler, geçmiş, tema ve dil tercihleri tamamen tarayıcınızda yerel olarak saklanır (`formethods:v2`).

## Özellik Galerisi

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/playground-python.png" alt="ForMethods Python oyun alanı ve tarayıcı-içi Pyodide canlı terminal çıktısı" width="100%" />
      <p align="center"><strong>Tarayıcı İçi Etkileşimli Terminal</strong><br /><sub>Python, C++20, JavaScript ve C# 14 kodlarını izole Web Worker'larda canlı tek-tek girdi (stdin) desteğiyle sunucusuz çalıştırın.</sub></p>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/web-preview.png" alt="ForMethods HTML ve CSS oyun alanı: yan yana kod editörü ve yalıtılmış canlı önizleme" width="100%" />
      <p align="center"><strong>Yalıtılmış HTML &amp; CSS Canlı Önizleme</strong><br /><sub>HTML ve CSS'i yan yana düzenleyin; sıkı temizleme ve CSP korumalı boş <code>sandbox</code>'lı <code>srcdoc</code> iframe içinde anında görün.</sub></p>
    </td>
  </tr>
  <tr>
    <td colspan="2" valign="top">
      <img src="docs/screenshots/curriculum-learn.png" alt="ForMethods sıfırdan ileri düzeye rehberli müfredat ve ilerleme takibi" width="100%" />
      <p align="center"><strong>Sıfırdan İleri Düzeye Yapılandırılmış Müfredat</strong><br /><sub>137 bölüm, 524 rehberli ders ve 412 referans kaydı; ön koşul akışı, uygulama kontrolleri ve yerel ilerleme kaydıyla birlikte.</sub></p>
    </td>
  </tr>
</table>

## Altı Teknoloji, Tek Birleşik Çalışma Alanı

| Teknoloji | Standart / Hedef | Bölüm | Rehberli Ders | Referans Kaydı | Toplam Konu | Tarayıcı Çalışma Ortamı |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| **Python** | Python 3.12 | 20 | 56 | 88 | 144 | Kendi barındırılan Pyodide 0.27.7 (CPython 3.12.7) Worker |
| **C++** | C++20 | 25 | 96 | 121 | 217 | Kendi barındırılan Clang / WASI WebAssembly Worker |
| **JavaScript** | ES2024 | 24 | 93 | 40 | 133 | İzole yerel Web Worker (Worker CSP) |
| **C#** | C# 14 / .NET 10 | 29 | 107 | 52 | 159 | Kendi barındırılan .NET 10 WebAssembly + Roslyn Worker |
| **HTML** | HTML Living Standard | 22 | 85 | 54 | 139 | Yalıtılmış `srcdoc` HTML/CSS canlı önizleme iframe |
| **CSS** | Modern CSS | 17 | 87 | 57 | 144 | Yalıtılmış `srcdoc` HTML/CSS canlı önizleme iframe |
| **Toplam** | **6 teknoloji** | **137** | **524** | **412** | **936** | **%100 tarayıcı içi** |

### Öne Çıkanlar

- **Tutarlı 6 Yüzeyli Çalışma Alanı**: Her teknoloji için **Ana Sayfa** (`/`, `/cpp`, `/javascript`, `/csharp`, `/html`, `/css`), **Öğren** (`.../learn`), **Keşfet** (`.../explore`), **Karşılaştır** (`.../compare`), **Oyun Alanı** (`.../playground`) ve statik üretilen **Ders & Referans Detay** sayfaları.
- **Evrensel Etkileşimli Terminal**: `input()`, `std::cin` / `std::getline`, `readline()` / `prompt()` ve `Console.ReadLine()` için canlı etkileşimli girdi (otomatik JSPI-olmayan yedek akışla) ve toplu testler/pratikler için isteğe bağlı hazır stdin çekmecesi.
- **Çok Dilli Deneyim**: **5 arayüz ve Python dili** (İngilizce, Türkçe, Almanca, Fransızca, İspanyolca) ve 6 teknolojinin tamamında eksiksiz **İngilizce + Türkçe müfredat**; ilk ziyarette sistem/tarayıcı dilini otomatik algılar.
- **Kendi Barındırılan Değişmez Runtime Varlıkları**: `next.config.ts`, sabitlenmiş Pyodide, Clang/WASI ve `.NET 10 / Roslyn` varlıklarını SHA-256 doğrulamasından geçirerek 1 yıllık değişmez önbellek başlıklarıyla sunar.

## Güvenlik ve İzolasyon

Tüm kullanıcı kodları yalnızca istemci tarafında çalışır — asla sunucuda ve asla ana belge iş parçacığında çalışmaz:

- **Web Worker İzolasyonu ve CSP**: Python, C++, JavaScript ve C# kodları global/prototip kilitlemesi, sıkı `Content-Security-Policy` başlıkları, sınırlı G/Ç kotaları ve zaman aşımı korumasına sahip tek kullanımlık Web Worker'larda çalışır.
- **Yalıtılmış HTML & CSS Önizleme**: Canlı önizlemeler DOM clobbering, MathML/SVG mXSS ve CSS ayrıştırıcı uyumsuzluklarına karşı temizlendikten sonra betik, dış ağ isteği, iç içe çerçeve ve form gönderimini engelleyen opak `sandbox=""` `srcdoc` `<iframe>` içinde oluşturulur.
- **Varlık Bütünlüğü ve Güvenlik Başlıkları**: Sabitlenmiş WebAssembly paketleri sembolik bağ kontrolü ve SHA-256 doğrulamasından geçer. Sayfa rotaları CSP, COOP, CORP, `nosniff`, `Referrer-Policy`, `Permissions-Policy` ve güvenli JSON-LD kaçışı uygular.

Ayrıntılı tehdit modeli, desteklenen sürümler ve gizli güvenlik açığı bildirimi için **[SECURITY.md](SECURITY.md)** dosyasına bakın.

## Geliştirme ve Dağıtım Rehberi

<details>
<summary><strong>Yerel Geliştirme ve Kendi Barındırılan Varlıklar</strong></summary>

<br />

```sh
npm ci
npm run dev
```

Tarayıcıda `http://localhost:3000/formethods` adresini açın (veya `3005` portu için `npm run dev -- --port 3005`).

- `predev` ve `prebuild` komutları `npm run curriculum:generate && npm run test:curriculum` adımlarını otomatik çalıştırır.
- `next.config.ts`, sabitlenmiş Python (`node_modules/pyodide`), C++ (`node_modules/@live-codes/clang-wasm`) ve C# (`runtime/csharp/distribution/v1/`) varlıklarını SHA-256 ile doğrulayıp git dışı `public/` klasörlerine kopyalar.
- Normal geliştirme ve derleme için **`.NET` SDK veya yerel C++ derleyicisi gerekmez**. C# dağıtımını kaynaktan yeniden derlemek için [runtime/csharp/README.md](runtime/csharp/README.md) dosyasına bakın.

</details>

<details>
<summary><strong>Doğrulama, Güvenlik Regresyon Kontrolleri ve Testler</strong></summary>

<br />

```sh
# Tip denetimi, lint ve güvenlik regresyonları
npx tsc --noEmit
npm run lint -- --no-cache
npm run test:security

# Müfredat, katalog ve canlı önizleme doğrulayıcıları
npm run curriculum:generate
npm run test:curriculum
npm run test:curriculum-performance
npm run test:catalog
npm run test:cpp-lessons
npm run test:javascript-lessons
npm run test:csharp-lessons
npm run test:html-lessons
npm run test:html-preview
npm run test:css-lessons
npm run test:css-preview

# Üretim derlemesi ve Playwright E2E testleri
npm run build
npm run test:e2e
```

Playwright testleri derlenmiş üretim sunucusuna karşı çalışır (`3005` portu doluysa `TEST_BASE_URL=http://127.0.0.1:3006/formethods` ile hedef portu değiştirebilirsiniz).

</details>

<details>
<summary><strong>Üretim Derlemesi ve Dağıtım (<code>https://egun.dev/formethods</code>)</strong></summary>

<br />

```sh
npm ci
npm run build
npm start -- --hostname 127.0.0.1 --port 3005
```

Temel dağıtım gereksinimleri (ayrıntılı ters vekil ayarları için [docs/deployment.md](docs/deployment.md)):

- **`basePath` değeri `/formethods`** (`src/lib/base-path.ts`) derleme zamanında sabitlenir; hem `/formethods` hem `/formethods/*` yollarını öneki silmeden veya yinelemeden iletin.
- **Üretilen varlıkları birlikte dağıtın**: `.next/`, `public/` (`public/pyodide/`, `public/cpp-runtime/`, `public/cpp-input/`, `public/csharp-runtime/` ve `public/*-worker*.js`), `runtime/csharp/distribution/v1/` ve üretim `node_modules/`.
- **Başlıkları koruyun**: Next.js `Content-Type`, `Cache-Control`, `Vary` ve sayfa/Worker `Content-Security-Policy` başlıklarını bozmadan iletin; `.gz` derleyici dosyalarına fazladan `Content-Encoding: gzip` eklemeyin.

</details>

Mimari ve doğrulama belgelerine [`docs/`](docs/) klasöründen ulaşabilirsiniz ([docs/deployment.md](docs/deployment.md), [docs/curriculum.md](docs/curriculum.md), [docs/v7-performance.md](docs/v7-performance.md)). Katkıda bulunmak için **[CONTRIBUTING.md](CONTRIBUTING.md)** rehberini inceleyin.

## Destek Ol / Bana Bir Kahve Ismarla

ForMethods öğrenme, öğretme ve kişisel çalışma için tamamen ücretsizdir — reklam yok, ödeme duvarı yok, izleme yok. ForMethods işinize yaradıysa veya yeni müfredat ve tarayıcı çalışma ortamlarının geliştirilmesine destek olmak isterseniz Patreon üzerinden bana bir kahve ısmarlayabilirsiniz:

<p>
  <a href="https://www.patreon.com/cw/ErenGun/membership">
    <img src="https://img.shields.io/badge/Patreon'da_Destek_Ol-Bana_Bir_Kahve_Ismarla-FF424D?style=for-the-badge&logo=patreon&logoColor=white" alt="Patreon'da ForMethods'u Destekle" />
  </a>
</p>

## Lisans

ForMethods (`Copyright (c) 2026 Eren Gün`), **[PolyForm Noncommercial License 1.0.0](LICENSE)** kapsamında lisanslanmıştır. Kişisel, eğitsel ve ticari olmayan kullanım serbesttir; **ticari amaçla kullanım Eren Gün'ün yazılı izni olmaksızın kesinlikle yasaktır.**

Pakete dahil edilen üçüncü parti tarayıcı çalışma ortamı bileşenleri (`runtime/csharp/licenses/`, `public/cpp-input/v1/LICENSE-MIT`, Pyodide/CPython, LLVM/Clang WASI ve .NET/Roslyn) kendi açık kaynak lisansları ve bildirimleri altında kalır.

---

<div align="center">

[egun.dev](https://egun.dev) · **Eren Gün** tarafından geliştirilmiştir.

[Canlı Platform](https://egun.dev/formethods) · [GitHub](https://github.com/Watercityli) · [Patreon](https://www.patreon.com/cw/ErenGun/membership)

</div>
