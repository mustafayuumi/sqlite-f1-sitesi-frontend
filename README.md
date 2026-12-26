# F1 2026 — Paddock

F1 2026 Grand Prix takvimini, antrenman/sıralama/yarış sonuçlarını, pilot profillerini, takımları ve sezon yorumlarını gösteren **Angular 19** frontend uygulaması.

## Docker ile Çalıştırma (Önerilen)

Node.js ve diğer tüm bağımlılıklar Docker içinde sağlanır. Bilgisayarınızda **Docker Desktop**'ın açık olması yeterlidir.

Proje klasöründe şu komutu çalıştırın:

```powershell
docker compose up --build
```

Uygulama hazır olduğunda tarayıcıdan şu adresi açın:

- **Frontend:** `http://localhost:4200`

Arka planda çalıştırmak için:

```powershell
docker compose up --build -d
```

Durdurmak için:

```powershell
docker compose down
```

### Yerel Node.js ile Çalıştırma (İsteğe Bağlı)

Docker yerine yerel Node.js kullanmak isterseniz:

```powershell
npm install
npm start
```

Ardından `http://localhost:4200` adresini açın.

## API Ayarı ve Gereksinimler

API varsayılan olarak `5000` portunda beklenir:

- `http://localhost:5000/api/v1` (yedek olarak `http://127.0.0.1:5000/api/v1`)

Farklı bir API adresi kullanmak için `src/app/services/f1-api.service.ts` dosyasındaki `apiBases` listesini güncelleyin.

Tarayıcının API'ye istek atabilmesi için backend'in `http://localhost:4200` origin'ine CORS izni vermesi gerekir.

## Kullanılan API Endpointleri

Frontend, [backend](https://github.com/mustafayuumi/sqlite-f1-sitesi-backend) tarafından sunulan API yapısını kullanır:

- `GET /api/v1/seasons/2026/grand-prix` — Grand Prix takvimi
- `GET /api/v1/grand-prix/{grand_prix_id}/sessions` — Grand Prix seansları
- `GET /api/v1/sessions/{session_id}/results` — Seans sonuçları
- `GET /api/v1/drivers` — Sezon pilotları
- `GET /api/v1/drivers/{driver_id}` — Pilot profili ve sezon sonuçları
- `GET /api/v1/drivers/{driver_id}/career-stats` — Pilotun kariyer pole, podyum ve şampiyonluk sayıları
- `GET /api/v1/teams` — Sezon takımları
- `GET /api/v1/teams/{team_id}` — Takım profili, pilotları ve yöneticileri
- `GET /api/v1/teams/{team_id}/championships` — Takımın şampiyonluk geçmişi
- `GET /api/v1/comments` — 2026 sezonu yorumlarını en yeniden en eskiye listeleme
- `POST /api/v1/comments` — 2026 sezonu için yeni yorum ekleme (`display_name`, `comment`)

Backend veritabanı ilk kurulumda boşsa backend tarafında `python -m scripts.import_2026_data` komutuyla 2026 verileri içe aktarılmalıdır. Sağlık kontrolü `GET http://localhost:5000/api/v1` üzerinden doğrulanabilir.

## Proje Mimarisi

Uygulama, **Angular 19 standalone component** mimarisi üzerine kuruludur ve üretim ortamında çok aşamalı (multi-stage) Docker imajı ile **Nginx** üzerinden sunulur.

### Klasör ve Dosya Yapısı

```text
sqlite-f1-sitesi-frontend/
├── Dockerfile                  # Node 22 build + Nginx Alpine runtime aşamaları
├── docker-compose.yml          # 4200:80 port yönlendirmesiyle servis tanımı
├── nginx.conf                  # SPA yönlendirmesi (try_files) ve statik dosya sunumu
├── angular.json                # Angular CLI ve asset (media/) yapılandırması
├── package.json                # Angular 19 bağımlılıkları ve npm scriptleri
├── media/                      # Pilot fotoğrafları ve takım logoları
└── src/
    ├── index.html              # Ana HTML kabuğu ve Roboto font bağlantıları
    ├── main.ts                 # Angular bootstrap giriş noktası
    ├── styles.css              # Küresel açık tema stilleri ve tasarım değişkenleri
    └── app/
        ├── app.component.ts    # Üst navigasyon (navbar), router-outlet ve footer
        ├── app.config.ts       # Uygulama sağlayıcıları (router vb.)
        ├── app.routes.ts       # Sayfa rotaları
        ├── models/
        │   └── f1.models.ts    # API yanıt ve veri modelleri (GrandPrix, Driver, Team, SeasonComment vb.)
        ├── services/
        │   └── f1-api.service.ts # REST API istemcisi, localhost/127.0.0.1 fallback ve GET önbelleği
        ├── utils/
        │   └── formatters.ts   # Tarih, tur/sıra formatlama, Türkçe ülke adları ve boşluksuz arama normalizasyonu
        ├── components/
        │   ├── results-table/  # Tekrar kullanılabilir seans sonuç tablosu bileşeni
        │   └── search-toolbar/ # Arama kutusu, temizle butonu ve sonuç sayacı bileşeni
        └── pages/
            ├── calendar/         # 2026 Grand Prix takvimi (arama ve ülke bayrakları)
            ├── grand-prix/       # Seçilen Grand Prix'nin seans sekmeleri ve sonuçları
            ├── session-category/ # Tüm GP'ler için Sıralama Turları veya Antrenman Turları görünümü
            ├── drivers/          # Pilot kartları ve arama
            ├── driver-profile/   # Pilot biyografisi, kariyer istatistikleri ve sezon sonuçları
            ├── teams/            # Takım kartları ve arama
            ├── team-profile/     # Takım detayları, yöneticiler, pilotlar ve şampiyonluk geçmişi
            ├── season-comments/  # 2026 sezonu yorum paylaşım formu ve yorum listesi
            └── not-found/        # Geçersiz rotalar için 404 sayfası
```

### Katmanlar ve Veri Akışı

1. **Sunum Katmanı (`pages/` ve `components/`)**:
   - Tüm sayfalar `standalone: true` olarak tanımlanmıştır; ortak arayüz elemanları (`ResultsTableComponent`, `SearchToolbarComponent`) bileşen olarak paylaşılır.
   - Rotalar `app.routes.ts` içinde tanımlıdır: `/`, `/grand-prix/:id`, `/qualifying`, `/practice`, `/drivers`, `/drivers/:id`, `/teams`, `/teams/:id`, `/comments`.
2. **Servis Katmanı (`services/f1-api.service.ts`)**:
   - Tüm HTTP isteklerini `fetch` üzerinden yönetir; `http://localhost:5000/api/v1` ve `http://127.0.0.1:5000/api/v1` adresleri arasında otomatik fallback yapar.
   - Salt okunur `GET` isteklerini (`requestCached`) bellek içi `Map` ile önbelleğe alır; yorum ekleme/listeleme gibi dinamik işlemlerde (`getComments`, `createComment`) önbelleksiz doğrudan istek atar.
3. **Model ve Yardımcı Katman (`models/`, `utils/`)**:
   - `f1.models.ts` backend JSON sözleşmesini TypeScript arayüzleriyle tipler.
   - `formatters.ts` tarih/sıra biçimlendirme, İngilizce–Türkçe ülke çevirisi, bayrak URL üretimi ve boşlukları yoksayarak (`normalizeTr`) Türkçe arama eşleştirmesi sağlar.
4. **Dağıtım Katmanı (`Dockerfile`, `nginx.conf`)**:
   - Build aşamasında `node:22-alpine` ile `npm run build` çalıştırılır; runtime aşamasında üretilen statik dosyalar `nginx:alpine` imajına kopyalanıp `4200` portundan sunulur.

## Proje Notları

- Kullanıcı istemleri: `prompt.md`
- Tamamlanan adımlar ve ilerleme notları: `ai_yapti.md`
