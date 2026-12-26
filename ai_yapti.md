# Yapay zekâ ilerleme kaydı

Bu dosya, projede tamamlanan işleri ve kararları başka bir yapay zekânın veya sohbetin konuşma geçmişine ihtiyaç duymadan sürdürebilmesi için kaydeder.

## Adım 1 — F1 2026 frontend temeli

- Frontend deposunu inceledim. Başlangıçta yalnızca `README.md` vardı ve çalışma ağacında kaydedilmemiş değişiklik yoktu.
- Kullanıcının ilk istemini `prompt.md` dosyasına, kullanıcının yazdığı biçimi koruyarak kaydettim.
- Backend deposunun README/API tanımlarını, API uç noktalarını, repository yanıt alanlarını ve SQLite şemasını inceledim.
- Backend'in önemli mevcut kısıtını doğruladım: ana dal yalnızca 2025 sezonuna izin veriyor (`/api/v1/seasons/2025/grand-prix`, 2026 isteği 404), pilot API'si de yalnızca 2025 verisi sunuyor. README ayrıca veritabanının boş oluşturulduğunu belirtiyor.
- Bu nedenle arayüzü istenen 2026 sezonu için hazırladım; backend'de olmayan takvim veya yarış sonuçları uydurmadım. API'den gelen HTTP ve bağlantı hataları arayüzde açıklayıcı gösterilecek.
- Düz HTML, CSS ve JavaScript ile Grand Prix takvimi/detayı, seans sonuç sekmeleri, pilot listesi ve pilot sezon profili sayfalarını uyguladım.
- İstemcinin backend'in `data` dizisi ve mevcut alan adlarıyla çalışmasını, API temel URL'sinin ayarlanabilmesini ve küçük ekran düzenlerini ekledim.
- Çalıştırma adımları, API temel adresi ve 2026/2025 backend uyumsuzluğu için `README.md` dokümantasyonunu yazdım.
- Doğrulama: `node --check app.js` ve `git diff --check` başarılı oldu. Mock API kullanan çalışma zamanı smoke testleri takvim, Grand Prix seans/sonuçları, pilot listesi/profili ve backend'in 2026 için döndürdüğü 404 mesajını doğruladı.

## Adım 2 — Yerel API adresini doğrulama

- Kullanıcının API adresi istemini `prompt.md` dosyasına kaydettim.
- `app.js` içindeki `API_BASE` değerini kontrol ettim; zaten `http://127.0.0.1:5000/api/v1` adresine istek gönderiyor. Backend'in mevcut `/api/v1` endpoint önekiyle uyumlu olduğundan JS'de gereksiz bir adres değişikliği yapmadım.
- README'de de aynı API adresi belgelenmiş durumda.
- Bu çalışma ortamından `127.0.0.1:5000` adresine `curl` ile bağlantı kurulamadı. Bu nedenle API'nin kullanıcı ortamında çalıştığını buradan doğrulayamadım; frontend tarayıcıda çalıştırıldığında `127.0.0.1` tarayıcının çalıştığı makineyi işaret eder.
- Doğrulama: `API_BASE` kaynak kodu üzerinden teyit edildi; yerel bağlantı denemesi başarısız oldu.

## Adım 3 — Frontend'i 2025 API endpointlerine uyarlama

- Kullanıcının bildirdiği beş endpointi `prompt.md` dosyasına kaydettim.
- İstemcinin sezon sabitini 2025 yaptım; takvim, Grand Prix detayları, seans sonuçları, pilot listesi ve pilot profilleri bu sezon verisiyle gösterilir.
- Sayfa başlığını ve arayüzdeki sezon etiketlerini 2025 olarak güncelledim.
- Hata ekranını 2026 desteği eksikmiş gibi göstermeyecek şekilde düzelttim; 2025 takvimi bulunamadığında API'nin hata mesajını gösterir.
- README'yi verilen tam `/api/v1/...` endpoint yolları ve yanıt biçimleriyle güncelledim.
- Doğrulama: `node --check app.js` ve `git diff --check` başarılı oldu. Mock API smoke testinde verilen beş endpointin tamamı 2025 yolu/kimlikleriyle çağrıldı; takvim, yarış seansı/sonuçları ve pilot profili görüntüleme doğrulandı. Arayüz ve README'de 2026 etiketi kalmadığını da kontrol ettim.

## Adım 4 — Açık tema ve 2026 sezonuna dönüş

- Kullanıcının açık tema ve 2026 sezonu istemini `prompt.md` dosyasına kaydettim.
- Koyu renk paletini açık arka plan, beyaz kartlar, koyu metin ve kırmızı vurgu renklerinden oluşan açık temaya çevirdim; tablo, kart, boş/hata durumları ve yükleme göstergelerinin kontrast renklerini de güncelledim.
- Sezon sabitini, sayfa başlığını, meta açıklamasını, header/navbar etiketini ve footer etiketini 2026 yaptım. Takvim isteği artık `/api/v1/seasons/2026/grand-prix` yolunu kullanır.
- README'ye backend'in daha önce bildirilen endpoint tanımının 2025 sezonu için olduğu ve 2026 API desteği yoksa takvim isteğinin 404 döneceği notunu ekledim.
- Doğrulama: `node --check app.js` ve `git diff --check` başarılı oldu. Mock API smoke testleri 2026 takvim endpointini, GP seans/sonuçlarını, navbar sezon etiketini, açık tema ayarını ve API 404 mesajını doğruladı.

## Adım 5 — 2026 backend uyumu ve port 5000 güncellemesi

- `prompt.md` dosyasında belirtilen kalıcı kural gereği kullanıcının yeni istemini `prompt.md` dosyasına ekledim.
- 5000 portunda çalışan canlı backend'i test ettim: `http://localhost:5000/api/v1` sağlık kontrolü `{"status":"ok"}` döndü ve tüm 2026 endpointleri (`/api/v1/seasons/2026/grand-prix`, `/api/v1/grand-prix/{id}/sessions`, `/api/v1/sessions/{id}/results`, `/api/v1/drivers`, `/api/v1/drivers/{id}`) canlı veri döndürdü (`http://127.0.0.1:5000` ise bu ortamda bağlantı reddi/erişim hatası verdi).
- `app.js` içindeki API taban adresini öncelikli olarak `http://localhost:5000/api/v1` ve yedek olarak `http://127.0.0.1:5000/api/v1` kullanacak şekilde (`API_BASES` ve `fetchWithFallback`) güncelledim.
- Canlı yarış sonuçlarında `position: null` olan (NC / Accident / Hydraulics vb.) kayıtlar ve `time: null` iken `gap` (`+2 laps` vb.) içeren kayıtlar için `formatPosition` ve `formatResultDetail` yardımcılarını ekledim; pilot profilindeki sonuç kartlarında da `position === null` durumunu `status` gösterecek şekilde düzelttim.
- `README.md` dosyasını yalnızca 2026 sezonunu sunan güncel backend README'sine uygun olarak güncelledim (`localhost:5000` / `127.0.0.1:5000`, `python -m scripts.import_2026_data` ve `/api/v1` sağlık kontrolü notları).
- Doğrulama: Canlı backend'de `http://localhost:5000/api/v1/seasons/2026/grand-prix` (23 GP), seanslar, sonuçlar (P1-P21 ve DNF/NC kayıtları), pilot listesi (37 pilot) ve pilot profili yanıtları doğrulandı; `Origin: http://localhost:5500` ile HTTP 200 ve `Access-Control-Allow-Origin: http://localhost:5500` CORS başlığı teyit edildi. `git diff --check` temiz geçti.

## Adım 6 — Roboto fontu ve pilot kartları tasarımı

- Kullanıcının font ve pilot kartı istemini `prompt.md` dosyasına ekledim.
- [index.html](file:///d:/kod/sqlite-f1-sitesi/sqlite-f1-sitesi-frontend/index.html) içindeki Google Fonts bağlantısını `Roboto` ve `Roboto Mono` ile değiştirdim; [styles.css](file:///d:/kod/sqlite-f1-sitesi/sqlite-f1-sitesi-frontend/styles.css) içindeki `--sans`, `--display` ve `--mono` font değişkenlerini Roboto ailesine güncelledim.
- Pilotlar sayfasındaki kart düzenini ([app.js](file:///d:/kod/sqlite-f1-sitesi/sqlite-f1-sitesi-frontend/app.js) `driverPortrait` / `renderDrivers` ve [styles.css](file:///d:/kod/sqlite-f1-sitesi/sqlite-f1-sitesi-frontend/styles.css) `.driver-card` / `.driver-media`) yeniledim: sol tarafta pilot resmi alanı (`image_url` / `headshot_url` / `photo_url` varsa görsel, yoksa SVG portre yer tutucusu) ve hemen altında pilot numarası, sağ tarafta ise pilot ismi ve kodu/uyruğu yer alacak şekilde düzenledim.
- Doğrulama: `git diff --check` temiz geçti.

## Adım 7 — Sıralama turları ve antrenman turları sekmeleri

- Kullanıcının yeni sekme istemini `prompt.md` dosyasına ekledim.
- [index.html](file:///d:/kod/sqlite-f1-sitesi/sqlite-f1-sitesi-frontend/index.html) üst menüsüne `Takvim` ve `Pilotlar` yanına `Sıralama Turları` (`#/qualifying`) ve `Antrenman Turları` (`#/practice`) sekmelerini ekledim; [styles.css](file:///d:/kod/sqlite-f1-sitesi/sqlite-f1-sitesi-frontend/styles.css) içinde 4 sekmeli menünün mobil ekranlarda da taşmadan görünmesi ve GP seans bloklarının (`.gp-session-block`) düzeni için stiller ekledim.
- [app.js](file:///d:/kod/sqlite-f1-sitesi/sqlite-f1-sitesi-frontend/app.js) içinde `requestCached`, `mapWithConcurrency`, `renderCategoryPage` ve `switchGpBlockSession` işlevlerini ekledim. `Sıralama Turları` sayfası tüm GP'lerin `qualifying` ve (sprint hafta sonlarında) `sprint_qualifying` seans sonuçlarını, `Antrenman Turları` sayfası ise tüm GP'lerin `practice_1`, `practice_2`, `practice_3` seans sonuçlarını GP bazlı seans sekmeleriyle birlikte gösterir.
- Doğrulama: Canlı backend üzerinde 23 Grand Prix'nin tamamında sıralama (23/23) ve antrenman (23/23) seanslarının bulunduğu doğrulandı; `git diff --check` temiz geçti.

## Adım 8 — Pilot resimlerini media klasöründe depolama

- Kullanıcının pilot görselleri istemini `prompt.md` dosyasına ekledim.
- Proje kökünde `media/` klasörü oluşturdum ve OpenF1 API (`headshot_url`) üzerinden 2026/2025 oturumlarında görseli bulunan 23 ana F1 pilotunun portre görselini `media/<driver_id>.png` adıyla indirdim (OpenF1'de görseli bulunmayan 14 yedek/test pilotu için kartta yedek SVG portre simgesi gösterilir).
- [app.js](file:///d:/kod/sqlite-f1-sitesi/sqlite-f1-sitesi-frontend/app.js) içinde `driverPortrait` işlevini `media/<driver_id>.png` yolunu kullanacak şekilde güncelledim ve eksik görseller için capture-phase `error` dinleyicisiyle (`driverFallbackSvg`) otomatik SVG geri dönüşü ekledim.
- [styles.css](file:///d:/kod/sqlite-f1-sitesi/sqlite-f1-sitesi-frontend/styles.css) içinde `.driver-avatar img` için `object-position: top center` ayarını ekledim.
- Doğrulama: `media/*.png` altında 23 adet geçerli PNG dosyası doğrulandı; `git diff --check` temiz geçti.

## Adım 9 — Pilot detay sayfasında resim, biyografi ve kariyer istatistikleri

- Kullanıcının pilot detay sayfası istemini `prompt.md` dosyasına ekledim.
- [app.js](file:///d:/kod/sqlite-f1-sitesi/sqlite-f1-sitesi-frontend/app.js) içinde `#/drivers/{driver_id}` rotası artık `GET /api/v1/drivers/{driver_id}` ile birlikte `GET /api/v1/drivers/{driver_id}/career-stats` endpointine paralel istek atar.
- `renderDriverProfile` ve `buildDriverBiography` ile pilot detay sayfasının üst bölümüne pilot resmi (`driverPortrait` / `media/<driver_id>.png`), pilot biyografisi (`.profile-bio`) ve `Şampiyonluk`, `Podyum`, `Pole Pozisyonu` istatistik kartları (`.profile-stats` -> `titles`, `podiums`, `poles`) eklendi; hemen altında pilotun çıktığı yarışlar ve seans sonuçları listelenir.
- [styles.css](file:///d:/kod/sqlite-f1-sitesi/sqlite-f1-sitesi-frontend/styles.css) içinde `.profile-avatar`, `.profile-bio`, `.profile-stats`, `.stat-card` stilleri ve mobil düzenlemeleri eklendi; [README.md](file:///d:/kod/sqlite-f1-sitesi/sqlite-f1-sitesi-frontend/README.md) yeni `/api/v1/drivers/career-stats` ve `/api/v1/drivers/{driver_id}/career-stats` endpointleriyle güncellendi.
- Doğrulama: Canlı backend'de `/api/v1/drivers/verstappen/career-stats` (`titles: 4, podiums: 141, poles: 51`), `/api/v1/drivers/ayumu-iwasa/career-stats` (`0` değerleri) ve `/api/v1/drivers/career-stats` (37 pilot) doğrulandı; `git diff --check` temiz geçti.

## Adım 10 — Kimi Antonelli biyografisi ve Türkçe ülke isimleri

- Kullanıcının istemini `prompt.md` dosyasına ekledim.
- [app.js](file:///d:/kod/sqlite-f1-sitesi/sqlite-f1-sitesi-frontend/app.js) içinde `countryNamesTr` sözlüğü ve `translateCountry` yardımcısını ekleyerek canlı API'den gelen tüm pilot ülke isimlerini (22 benzersiz ülke adı) Türkçeleştirdim; pilot kartlarında (`renderDrivers`), pilot detay başlığında (`renderDriverProfile`) ve pilot biyografilerinde (`buildDriverBiography`) bu Türkçe adların kullanılmasını sağladım.
- `buildDriverBiography` içinde `driver.id === "antonelli"` için `"Tarihin en genç F1 şampiyonudur."` ifadesini ekledim.
- Doğrulama: `git diff --check` temiz geçti.

## Adım 11 — Takımlar sayfası ve takım görselleri

- `prompt.md` dosyasındaki kalıcı kurallar gereği kullanıcının yeni istemini `prompt.md` dosyasına ekledim.
- Canlı backend'den (`http://localhost:5000/api/v1/teams`, `/api/v1/teams/{team_id}`, `/api/v1/teams/{team_id}/championships`) 2026 sezonuna katılan 11 takımın (Alpine, Aston Martin, Audi, Cadillac, Ferrari, Haas F1 Team, McLaren, Mercedes, Racing Bulls, Red Bull Racing, Williams) veri yapısını doğruladım.
- Pilot görselleriyle aynı düzende (`media/<team_id>.png`) 11 takım için görsel dosyalarını `media/` klasöründe oluşturdum (`alpine.png`, `aston-martin.png`, `audi.png`, `cadillac.png`, `ferrari.png`, `haas.png`, `mclaren.png`, `mercedes.png`, `racing-bulls.png`, `red-bull.png`, `williams.png`).
- [index.html](file:///d:/kod/sqlite-f1-sitesi/sqlite-f1-sitesi-frontend/index.html) üst menüsünde `Pilotlar` bağlantısının yanına `Takımlar` (`#/teams`) bağlantısını ekledim.
- [app.js](file:///d:/kod/sqlite-f1-sitesi/sqlite-f1-sitesi-frontend/app.js) içinde `teamPortrait`, `teamFallbackSvg`, `renderTeams` ve `renderTeamProfile` işlevlerini ekleyerek `#/teams` (tüm katılan takımlar) ve `#/teams/{team_id}` (takım detayları, istatistikler, pilotlar, yöneticiler ve geçmiş takımlar şampiyonluğu sıralamaları) rotalarını bağladım; ülke adları `translateCountry` ile Türkçeleştirildi.
- [styles.css](file:///d:/kod/sqlite-f1-sitesi/sqlite-f1-sitesi-frontend/styles.css) içine `.team-grid`, `.team-card`, `.team-avatar`, `.team-profile-stats`, `.team-section-grid`, `.info-panel`, `.info-row`, `.title-years` ve mobil uyumlu medya sorgularını ekledim.
- Doğrulama: `node --check app.js` ve `git diff --check` çalıştırıldı.

## Adım 12 — Gerçek resmi takım logoları

- Kullanıcının istemini `prompt.md` dosyasına ekledim.
- 2026 sezonunda yer alan 11 takımın gerçek resmi logolarını `media.formula1.com` (`common/f1/2026/{team}/2026{team}logo.png`) üzerinden indirerek `media/<team_id>.png` dosyalarının üzerine yazdım (`alpine.png`, `aston-martin.png`, `audi.png`, `cadillac.png`, `ferrari.png`, `haas.png`, `mclaren.png`, `mercedes.png`, `racing-bulls.png`, `red-bull.png`, `williams.png`).
- [styles.css](file:///d:/kod/sqlite-f1-sitesi/sqlite-f1-sitesi-frontend/styles.css) içinde `.team-avatar img` kuralını `object-fit: contain; padding: 8px;` olarak güncelleyerek şeffaf arka planlı resmi logoların kesilmeden görünmesini sağladım.

## Adım 13 — Takvimde ülke bayrakları ve round numarası düzeni

- Kullanıcının istemini `prompt.md` dosyasına ekledim.
- [app.js](file:///d:/kod/sqlite-f1-sitesi/sqlite-f1-sitesi-frontend/app.js) içinde `countryFlagCodes` eşlemesini ve `renderCountryFlag` yardımcısını ekledim (`https://flagcdn.com/w80/{code}.png`).
- `renderCalendar` içinde sıra numarasının altındaki `ROUND` yazısını kaldırdım ve sıra numarası ile Grand Prix başlığı arasına ülke bayrağını (`01 [bayrak] Australian Grand Prix`) yerleştirdim; ülke adlarını da `translateCountry` ile Türkçeleştirdim.
- [styles.css](file:///d:/kod/sqlite-f1-sitesi/sqlite-f1-sitesi-frontend/styles.css) içinde `.race-card` ızgara sütunlarını bayrağa uygun şekilde masaüstü ve mobil ekranlarda güncelledim, `.race-flag` stilini ekledim.

## Adım 14 — Takım yöneticilerinin görev süresi gösterimi

- Kullanıcının istemini `prompt.md` dosyasına ekledim.
- [app.js](file:///d:/kod/sqlite-f1-sitesi/sqlite-f1-sitesi-frontend/app.js) içinde `renderTeamProfile` bölümündeki yönetici görev süresi etiketini `${manager.active_from}+` yerine `${manager.active_from} - Günümüz` olarak güncelledim.

## Adım 15 — Takvim, pilotlar ve takımlar sayfalarında arama kutusu

- Kullanıcının istemini `prompt.md` dosyasına ekledim.
- [app.js](file:///d:/kod/sqlite-f1-sitesi/sqlite-f1-sitesi-frontend/app.js) içinde `renderSearchToolbar`, `renderSearchEmpty` ve `bindCardSearch` yardımcılarını ekleyerek Takvim (`.race-name`), Pilotlar (`.driver-info h2`) ve Takımlar (`.team-info h2`) sayfalarına arama kutusu ekledim.
- Arama kutusu görseldeki tüm kurallara uygundur: yalnızca kart başlıklarını filtreler, büyük/küçük harf duyarsızdır ve baş/sondaki boşlukları yok sayar (`trim().toLocaleLowerCase("tr-TR")`), yazdıkça (`input`) canlı çalışır ve eşleşen kart sayısını gösterir, eşleşme yoksa boş sonuç mesajı gösterir, `Temizle` düğmesi kutuyu boşaltır ve tüm kartları tekrar gösterir.
- [styles.css](file:///d:/kod/sqlite-f1-sitesi/sqlite-f1-sitesi-frontend/styles.css) içinde sitenin açık temasına uyumlu `.search-toolbar`, `.search-input-wrap`, `.search-input`, `.search-clear`, `.search-count` ve `.is-hidden` stillerini ekledim.

## Adım 16 — Takvim aramasında Türkçe ülke adı desteği

- Kullanıcının istemini `prompt.md` dosyasına ekledim.
- [app.js](file:///d:/kod/sqlite-f1-sitesi/sqlite-f1-sitesi-frontend/app.js) içinde takvim kartlarına `data-search-country` özelliğiyle Türkçe ülke adını (`translateCountry(race.country)`) ekledim ve `bindCardSearch` işlevine `extraAttr` desteği ekleyerek takvim aramasında hem Grand Prix başlığının hem de Türkçe ülke adının aranabilmesini sağladım (ör. `"çin"` yazınca `Chinese Grand Prix` bulunur).


## 17. Angular 19 ve Docker ile yeniden yazma

- `prompt.md` dosyasına 17. istem eklendi.
- Proje `app.js` merkezli vanilla JS yapısından **Angular 19 (standalone components)** mimarisine taşındı; mevcut açık tema, Roboto fontu, renkler, kart yapısı ve tüm sayfalar/özellikler korundu:
  - `src/app/models/f1.models.ts`: API veri modelleri
  - `src/app/utils/formatters.ts`: Türkçe ülke isimleri, bayrak URL eşlemeleri, seans etiketleri, tarih/round/pozisyon formatlayıcıları
  - `src/app/services/f1-api.service.ts`: `localhost:5000` / `127.0.0.1:5000` fallback, önbellekleme ve eşzamanlı istek yardımcıları
  - `src/app/components/results-table/results-table.component.ts` & `src/app/components/search-toolbar/search-toolbar.component.ts`: Ortak bileşenler
  - `src/app/pages/`: `calendar`, `grand-prix`, `session-category` (sıralama ve antrenman turları), `drivers`, `driver-profile` (Kimi Antonelli özel biyografi cümlesi dahil), `teams`, `team-profile` (`active_from - Günümüz` gösterimi dahil) ve `not-found` sayfaları
  - `src/app/app.routes.ts` & `src/app/app.config.ts`: `withHashLocation()` ile `#/` URL uyumluluğu
  - `src/styles.css`: Mevcut tasarım ve tema stilleri korundu
  - `angular.json`: `media/` klasörü doğrudan `/media` olarak asset çıktısına bağlandı
- Docker yapılandırması eklendi:
  - `Dockerfile`: `node:22-alpine` build aşaması + `nginx:alpine` çalışma aşaması
  - `nginx.conf`: SPA fallback ve `/media/` cache ayarı
  - `docker-compose.yml`: `4200:80` port yönlendirmesi
  - `.dockerignore`: Gereksiz dosya/klasör dışlamaları
- `.gitignore` oluşturuldu (`node_modules`, `dist`, `.angular/cache`, editör/OS dosyaları ve loglar eklendi).
- **Not:** Docker build doğrulaması çalıştırıldığında Docker Desktop daemon'u kapalı olduğu için (`dockerDesktopLinuxEngine` bulunamadı) build tamamlanamadı; Docker Desktop başlatıldıktan sonra `docker compose up --build` ile çalıştırılabilir.


## 18. README.md çalıştırma talimatları

- `prompt.md` dosyasına 18. istem eklendi.
- `README.md`, Angular 19 ve Docker yapısına göre güncellendi (`docker compose up --build`, arka plan modu, durdurma komutu, yerel `npm start` seçeneği, `src/app/services/f1-api.service.ts` API ayarı ve takım endpointleri eklendi).


## 19. Docker build kontrolü ve düzeltmeler

- `prompt.md` dosyasına 19. istem eklendi.
- `docker build -t f1-paddock-frontend .` çalıştırılarak 3 build hatası tespit edildi ve giderildi:
  1. `src/app/app.config.ts`: `./app/app.routes` import yolu `./app.routes` olarak düzeltildi.
  2. `src/app/pages/session-category/session-category.component.ts`: `mapWithConcurrency` callback dönüş tipi `Promise<GpBlock | null>` olarak açıkça belirtilerek `TS2322` / `TS2677` tip hatası giderildi.
  3. `angular.json`: `production` yapılandırmasında `optimization.fonts: false` ayarlanarak Docker build sırasında Google Fonts inlining hatası giderildi.
- `docker build -t f1-paddock-frontend .` başarıyla tamamlandı (`Application bundle generation complete`).


## 2026-12-23 - Sezon Yorumları Sayfası
- `src/app/models/f1.models.ts` içine `SeasonComment` ve `CreateSeasonCommentPayload` arayüzleri eklendi.
- `src/app/services/f1-api.service.ts` içine `GET /api/v1/comments` (`getComments`) ve `POST /api/v1/comments` (`createComment`) metodları eklendi; `fetchWithFallback` ve `request` metodları `RequestInit` destekleyecek şekilde güncellendi.
- `src/app/pages/season-comments/season-comments.component.ts` oluşturuldu: yalnızca `display_name` (Görünecek Ad) ve `comment` (Yorum) alanları içeren form ile yorum paylaşımı ve en yeniden en eskiye yorum listeleme eklendi.
- `src/app/app.routes.ts` içine `/comments` rotası, `src/app/app.component.ts` içine Takımlar sekmesinin yanına `Sezon Yorumları` navigasyon bağlantısı eklendi.
- `prompt.md` ve `ai_yapti.md` güncellendi.


## 2026-12-26 - Aramada Boşlukları Yoksayma
- `src/app/utils/formatters.ts` içindeki `normalizeTr` fonksiyonu `replace(/\s+/g, '')` ile güncellendi; böylece Takvim, Pilotlar ve Takımlar sayfalarındaki tüm arama kutuları baştaki, sondaki ve harfler arasındaki boşlukları yoksayarak arama yapar (ör. `ç    in` → `çin`).
- `prompt.md` ve `ai_yapti.md` güncellendi.
- Kök dizindeki eski `app.js` içindeki `bindCardSearch` → `applyFilter` fonksiyonu da `normalizeSearch` (`replace(/\s+/g, "")`) ile güncellendi.


## 2026-12-26 - README.md Proje Mimarisi
- `README.md` dosyasına **Proje Mimarisi** bölümü eklendi: klasör/dosya yapısı ağacı, sunum/servis/model-yardımcı/dağıtım katmanları, rotalar ve veri akışı açıklandı.
- Eksik olan `/api/v1/comments` (`GET` ve `POST`) endpointleri de `README.md`'deki API listesine eklendi.
- `prompt.md` ve `ai_yapti.md` güncellendi.
