# F1 2026 — Paddock

F1 2026 Grand Prix takvimini, antrenman/sıralama/yarış sonuçlarını, pilot profillerini ve takımları gösteren **Angular 19** frontend uygulaması.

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

Backend veritabanı ilk kurulumda boşsa backend tarafında `python -m scripts.import_2026_data` komutuyla 2026 verileri içe aktarılmalıdır. Sağlık kontrolü `GET http://localhost:5000/api/v1` üzerinden doğrulanabilir.

## Proje Notları

- Kullanıcı istemleri: `prompt.md`
- Tamamlanan adımlar ve ilerleme notları: `ai_yapti.md`
